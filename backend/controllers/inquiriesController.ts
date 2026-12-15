import type { Request, Response } from "express";
import type { PoolClient } from "pg";
import path from "path";
import mammoth from "mammoth";
import { pool } from "../config/db.js";
import { verifyRecaptchaToken } from "../utils/recaptcha.js";
import { sendAdminContactNotification, sendContactEnquiryAck } from "../utils/emailService.js";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ATTACHMENT_MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

function getSafeAttachmentName(originalName: string): string {
  return (
    originalName
      .replace(/\\/g, "/")
      .split("/")
      .pop()
      ?.replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 255) || ""
  );
}

function hasExpectedFileSignature(buffer: Buffer, extension: string): boolean {
  switch (extension) {
    case ".pdf":
      return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    case ".doc":
      return buffer.subarray(0, 8).equals(Buffer.from("D0CF11E0A1B11AE1", "hex"));
    case ".docx":
      return (
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        [0x03, 0x05, 0x07].includes(buffer[2]) &&
        [0x04, 0x06, 0x08].includes(buffer[3])
      );
    case ".jpg":
    case ".jpeg":
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case ".png":
      return buffer.subarray(0, 8).equals(Buffer.from("89504E470D0A1A0A", "hex"));
    default:
      return false;
  }
}

function contentDisposition(disposition: "inline" | "attachment", filename: string): string {
  const fallbackName = filename.replace(/[^A-Za-z0-9._ -]/g, "_") || "attachment";
  const encodedName = encodeURIComponent(filename).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${disposition}; filename="${fallbackName}"; filename*=UTF-8''${encodedName}`;
}

export async function getInquiries(_req: Request, res: Response) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, company, phone, message, status, created_at,
              attachment_name, attachment_url, attachment_mime_type, attachment_size
       FROM contact_inquiries
       ORDER BY created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch inquiries",
    });
  }
}

export async function createInquiry(req: Request, res: Response) {
  const { name, email, company, phone, message, recaptchaToken } = req.body ?? {};
  const check = await verifyRecaptchaToken(recaptchaToken, "contact_enquiry", req);
  if (!check.ok) {
    res.status(400).json({ success: false, message: check.message });
    return;
  }
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    res.status(400).json({ success: false, message: "name, email, and message are required" });
    return;
  }

  const uploadedFile = req.file;
  let attachmentName: string | null = null;
  let attachmentMimeType: string | null = null;
  let attachmentSize: number | null = null;
  if (uploadedFile) {
    attachmentName = getSafeAttachmentName(uploadedFile.originalname);
    if (!attachmentName) {
      res.status(400).json({ success: false, message: "Attachment filename is required" });
      return;
    }

    const extension = path.extname(attachmentName).toLowerCase();
    const expectedMimeType = ATTACHMENT_MIME_TYPES[extension];
    if (
      !expectedMimeType ||
      (uploadedFile.mimetype !== expectedMimeType &&
        uploadedFile.mimetype !== "application/octet-stream") ||
      !hasExpectedFileSignature(uploadedFile.buffer, extension)
    ) {
      res.status(400).json({ success: false, message: "Unsupported or invalid attachment file" });
      return;
    }
    if (uploadedFile.size === 0 || uploadedFile.size > MAX_ATTACHMENT_BYTES) {
      res.status(413).json({
        success: false,
        message: "Attachment must be between 1 byte and 10 MB",
      });
      return;
    }
    attachmentMimeType = expectedMimeType;
    attachmentSize = uploadedFile.size;
  }

  let client: PoolClient | undefined;
  let transactionStarted = false;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    transactionStarted = true;
    const { rows } = await client.query(
      `INSERT INTO contact_inquiries
        (name, email, company, phone, message, attachment_name, attachment_url,
         attachment_mime_type, attachment_size, attachment_content)
       VALUES ($1, $2, $3, $4, $5, $6, NULL, $7, $8, $9)
       RETURNING id, name, email, company, phone, message, status, created_at,
                 attachment_name, attachment_url, attachment_mime_type, attachment_size`,
      [
        name.trim(),
        email.trim(),
        typeof company === "string" && company.trim() ? company.trim() : null,
        typeof phone === "string" && phone.trim() ? phone.trim() : null,
        message.trim(),
        attachmentName,
        attachmentMimeType,
        attachmentSize,
        uploadedFile?.buffer || null,
      ]
    );
    const inquiry = rows[0];
    if (uploadedFile) {
      inquiry.attachment_url = `/api/inquiries/${inquiry.id}/attachment`;
      await client.query(
        "UPDATE contact_inquiries SET attachment_url = $1 WHERE id = $2",
        [inquiry.attachment_url, inquiry.id]
      );
    }
    await client.query("COMMIT");
    transactionStarted = false;
    void sendContactEnquiryAck({ name, email, company, phone, message }).catch((err) => {
      console.error("[inquiries] Failed to send contact enquiry acknowledgement email:", err);
    });
    void sendAdminContactNotification({
      inquiryId: inquiry.id,
      name,
      email,
      company,
      phone,
      message,
      attachmentName,
      attachmentBuffer: uploadedFile?.buffer || null,
      attachmentMimeType,
    }).catch((err) => {
      console.error("[inquiries] Failed to send admin contact notification email:", err);
    });
    res.status(201).json({ success: true, data: inquiry });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[inquiries] Failed to roll back enquiry transaction:", rollbackError);
      }
    }
    console.error("[inquiries] Failed to save enquiry:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit enquiry",
    });
  } finally {
    client?.release();
  }
}

export async function getInquiryAttachment(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid enquiry id" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `SELECT attachment_name, attachment_mime_type, attachment_content
       FROM contact_inquiries
       WHERE id = $1`,
      [id]
    );
    const attachment = rows[0];
    if (!attachment || !Buffer.isBuffer(attachment.attachment_content)) {
      res.status(404).json({ success: false, message: "Attachment not found" });
      return;
    }

    if (req.query.preview === "html" && /\.docx?$/i.test(attachment.attachment_name || "")) {
      try {
        const result = await mammoth.convertToHtml({ buffer: attachment.attachment_content });
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "private, no-store");
        res.send(`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;line-height:1.6;color:#111827;max-width:760px;margin:0 auto}table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border:1px solid #d1d5db;padding:6px 10px;text-align:left}img{max-width:100%;height:auto}</style></head><body>${result.value}</body></html>`);
        return;
      } catch {
        res.status(415).send("<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:24px;color:#4b5563'>Preview is not available for this Word document. Please use Download.</body></html>");
        return;
      }
    }

    const disposition = req.query.disposition === "inline" ? "inline" : "attachment";
    res.setHeader("Content-Type", attachment.attachment_mime_type);
    res.setHeader("Content-Length", attachment.attachment_content.length);
    res.setHeader("Content-Disposition", contentDisposition(disposition, attachment.attachment_name));
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(attachment.attachment_content);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve attachment",
    });
  }
}

export async function updateInquiryStatus(req: Request, res: Response) {
  const { status } = req.body;
  try {
    const { rows } = await pool.query(
      "UPDATE contact_inquiries SET status = $1 WHERE id = $2 RETURNING *",
      [status || "reviewed", req.params.id]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Inquiry not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update inquiry",
    });
  }
}

export async function deleteInquiry(req: Request, res: Response) {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM contact_inquiries WHERE id = $1",
      [id]
    );
    if (!rowCount) {
      res.status(404).json({ success: false, message: "Inquiry not found" });
      return;
    }
    res.json({ success: true, message: "Inquiry deleted" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete inquiry",
    });
  }
}
