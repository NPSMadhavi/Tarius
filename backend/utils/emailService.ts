import nodemailer from "nodemailer";
import { pool } from "../config/db.js";
import path from "path";
import fs from "fs";

const BRAND_RED = "#ef0715";
const DEFAULT_WEBSITE_URL = "https://tarius.netopsys.in";
const LOGO_CID = "tarius-logo@tarius";

function getLogoPath(): string {
  // In both dev and compiled dist, resolve relative to the project root
  // backend/index.ts sets backendRoot = project root; we mirror that logic here
  const backendRoot = __dirname.endsWith("dist" + path.sep) || __dirname.endsWith("dist")
    ? path.resolve(__dirname, "..")
    : __dirname.includes(path.sep + "dist" + path.sep)
      ? path.resolve(__dirname, "..", "..", "..")
      : path.resolve(__dirname, "..");

  const candidates = [
    // Compiled: backend/dist/utils/ → backend/ → frontend/src/assets/
    path.resolve(__dirname, "..", "..", "..", "frontend", "src", "assets", "tarius-logo.png"),
    // Dev: backend/utils/ → backend/ → frontend/src/assets/
    path.resolve(__dirname, "..", "..", "frontend", "src", "assets", "tarius-logo.png"),
    // Relative to backendRoot
    path.resolve(backendRoot, "..", "frontend", "src", "assets", "tarius-logo.png"),
    // Env override
    ...(process.env.EMAIL_LOGO_PATH ? [process.env.EMAIL_LOGO_PATH] : []),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[2]; // return best guess for logging even if missing
}

function getWebsiteUrl(): string {
  return (process.env.WEBSITE_URL || DEFAULT_WEBSITE_URL).replace(/\/+$/, "");
}

function getBackendUrl(): string {
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");
}

function escapeHtml(input: string): string {
  return String(input || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null;
  }
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function logEmailDelivery(params: {
  recipient: string;
  emailType: "contact_enquiry" | "newsletter_subscription";
  subject: string;
  status: "sent" | "skipped" | "failed";
  errorMessage?: string | null;
}) {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        recipient TEXT NOT NULL,
        email_type TEXT NOT NULL,
        subject TEXT NOT NULL,
        status TEXT NOT NULL,
        error_message TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await pool.query(
      `INSERT INTO email_logs (recipient, email_type, subject, status, error_message)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        params.recipient,
        params.emailType,
        params.subject,
        params.status,
        params.errorMessage || null,
      ]
    );
  } catch (err) {
    console.error("[emailService] Failed to write email_logs:", err);
  }
}

async function sendHtmlEmail(params: {
  to: string;
  subject: string;
  html: string;
  emailType: "contact_enquiry" | "newsletter_subscription";
}) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn(`[emailService] SMTP not configured; skipped ${params.emailType} email to ${params.to}`);
    await logEmailDelivery({
      recipient: params.to,
      emailType: params.emailType,
      subject: params.subject,
      status: "skipped",
      errorMessage: "SMTP credentials not configured",
    });
    return;
  }

  const fromName = process.env.SMTP_FROM_NAME || "Tarius Technology";
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  // Build CID logo attachment — only attach if the file exists
  const logoPath = getLogoPath();
  const logoAttachment = fs.existsSync(logoPath)
    ? [{
        filename: "tarius-logo.png",
        path: logoPath,
        cid: LOGO_CID,
        contentType: "image/png",
      }]
    : [];

  if (!fs.existsSync(logoPath)) {
    console.warn(`[emailService] Logo not found at: ${logoPath}`);
  }

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: logoAttachment,
    });
    await logEmailDelivery({
      recipient: params.to,
      emailType: params.emailType,
      subject: params.subject,
      status: "sent",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[emailService] Failed to send ${params.emailType} email to ${params.to}:`, message);
    await logEmailDelivery({
      recipient: params.to,
      emailType: params.emailType,
      subject: params.subject,
      status: "failed",
      errorMessage: message,
    });
  }
}

function wrapEmailLayout(title: string, bodyHtml: string, footerExtraHtml = ""): string {
  const websiteUrl = getWebsiteUrl();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Poppins','Inter',Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background-color:${BRAND_RED};height:6px;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:24px 28px 16px;border-bottom:1px solid #f0f0f0;">
              <a href="${websiteUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="cid:${LOGO_CID}" alt="Tarius Technology" height="32" style="display:block;border:0;max-width:220px;height:auto;" />
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background-color:#fafafa;border-top:1px solid #eeeeee;font-size:12.5px;line-height:1.6;color:#6b7280;">
              <strong style="color:#1a1a1a;">Tarius Technology Pte. Ltd.</strong><br />
              20 Sin Ming Lane, #07-54, Midview City, Singapore 573968<br />
              Phone: +65 6694 3186 &nbsp;|&nbsp;
              <a href="${websiteUrl}" target="_blank" style="color:${BRAND_RED};text-decoration:none;">${websiteUrl}</a>
              ${footerExtraHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendContactEnquiryAck(params: {
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  message: string;
}) {
  const websiteUrl = getWebsiteUrl();
  const subject = "Thank you for contacting Tarius Technology";
  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">We have received your enquiry</h1>
    <p style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#374151;">
      Dear ${escapeHtml(params.name)},
    </p>
    <p style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#374151;">
      Thank you for reaching out to <strong>Tarius Technology Pte. Ltd.</strong> Our engineering team has received your enquiry and will review your requirements and respond shortly.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
      <tr>
        <td style="padding:16px 18px;font-size:13.5px;line-height:1.6;color:#374151;">
          <div style="font-weight:600;color:#111827;margin-bottom:8px;">Submitted Details</div>
          <div><strong>Name:</strong> ${escapeHtml(params.name)}</div>
          <div><strong>Company:</strong> ${escapeHtml(params.company || "—")}</div>
          <div><strong>Phone:</strong> ${escapeHtml(params.phone || "—")}</div>
          <div><strong>Email:</strong> ${escapeHtml(params.email)}</div>
          <div style="margin-top:8px;"><strong>Message:</strong><br />${escapeHtml(params.message).replace(/\n/g, "<br />")}</div>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#4b5563;">
      In the meantime, feel free to explore our products and services at <a href="${websiteUrl}" target="_blank" style="color:${BRAND_RED};text-decoration:none;font-weight:500;">${websiteUrl}</a>.
    </p>
  `;

  await sendHtmlEmail({
    to: params.email,
    subject,
    html: wrapEmailLayout(subject, bodyHtml),
    emailType: "contact_enquiry",
  });
}

export async function sendNewsletterSubscriptionAck(params: { email: string }) {
  const websiteUrl = getWebsiteUrl();
  const backendUrl = getBackendUrl();
  const unsubscribeUrl = `${backendUrl}/api/unsubscribe?email=${encodeURIComponent(params.email)}`;
  const subject = "Welcome to Tarius Technology Updates";
  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">Thank you for subscribing</h1>
    <p style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#374151;">
      Thank you for subscribing to <strong>Tarius Technology Pte. Ltd.</strong> updates with <strong>${escapeHtml(params.email)}</strong>.
    </p>
    <p style="margin:0 0 20px;font-size:14.5px;line-height:1.65;color:#374151;">
      You will receive company news, semiconductor &amp; solar equipment announcements, and technical service updates.
    </p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
      <tr>
        <td style="background-color:${BRAND_RED};border-radius:999px;">
          <a href="${websiteUrl}" target="_blank" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
            Visit Our Website
          </a>
        </td>
      </tr>
    </table>
  `;
  const footerExtraHtml = `
    <div style="margin-top:10px;">
      No longer wish to receive these updates?
      <a href="${unsubscribeUrl}" target="_blank" style="color:${BRAND_RED};text-decoration:underline;">Unsubscribe here</a>.
    </div>
  `;

  await sendHtmlEmail({
    to: params.email,
    subject,
    html: wrapEmailLayout(subject, bodyHtml, footerExtraHtml),
    emailType: "newsletter_subscription",
  });
}

export async function notifyAllSubscribers(params: {
  type: "banner" | "product" | "service";
  title: string;
  description?: string | null;
}) {
  try {
    const { rows } = await pool.query<{ email: string }>(
      "SELECT email FROM subscribers WHERE status IS DISTINCT FROM 'unsubscribed'"
    );
    if (!rows || rows.length === 0) return;

    const websiteUrl = getWebsiteUrl();
    const backendUrl = getBackendUrl();
    const label =
      params.type === "banner"
        ? "New Announcement"
        : params.type === "product"
          ? "New Product"
          : "New Service";
    const subject = `${label} from Tarius Technology: ${params.title}`;

    for (const row of rows) {
      const email = row.email;
      const unsubscribeUrl = `${backendUrl}/api/unsubscribe?email=${encodeURIComponent(email)}`;
      const bodyHtml = `
        <div style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${BRAND_RED};margin-bottom:8px;">
          ${escapeHtml(label)}
        </div>
        <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">${escapeHtml(params.title)}</h1>
        ${
          params.description
            ? `<p style="margin:0 0 20px;font-size:14.5px;line-height:1.65;color:#374151;">${escapeHtml(params.description)}</p>`
            : ""
        }
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
          <tr>
            <td style="background-color:${BRAND_RED};border-radius:999px;">
              <a href="${websiteUrl}" target="_blank" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
                View on Website
              </a>
            </td>
          </tr>
        </table>
      `;
      const footerExtraHtml = `
        <div style="margin-top:10px;">
          No longer wish to receive these updates?
          <a href="${unsubscribeUrl}" target="_blank" style="color:${BRAND_RED};text-decoration:underline;">Unsubscribe here</a>.
        </div>
      `;

      await sendHtmlEmail({
        to: email,
        subject,
        html: wrapEmailLayout(subject, bodyHtml, footerExtraHtml),
        emailType: "newsletter_subscription",
      });
    }
  } catch (err) {
    console.error("[emailService] Failed to notify subscribers:", err);
  }
}
