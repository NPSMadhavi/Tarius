import nodemailer from "nodemailer";
import { pool } from "../config/db.js";
import path from "path";
import fs from "fs";

const BRAND_RED = "#ef0715";
const DEFAULT_WEBSITE_URL = "https://tarius.netopsys.in";
const LOGO_CID = "tarius-logo@tarius";
const EMAIL_LOGO_FILE = "tarius-logo-email.png";
const FALLBACK_LOGO_FILE = "tarius-logo.png";

export function getLogoPath(): string {
  // In both dev and compiled dist, resolve relative to the project root
  // backend/index.ts sets backendRoot = project root; we mirror that logic here
  const backendRoot = __dirname.endsWith("dist" + path.sep) || __dirname.endsWith("dist")
    ? path.resolve(__dirname, "..")
    : __dirname.includes(path.sep + "dist" + path.sep)
      ? path.resolve(__dirname, "..", "..", "..")
      : path.resolve(__dirname, "..");

  const logoCandidates = (filename: string) => [
    // Compiled: backend/dist/utils/ → backend/ → frontend/src/assets/
    path.resolve(__dirname, "..", "..", "..", "frontend", "src", "assets", filename),
    // Dev: backend/utils/ → backend/ → frontend/src/assets/
    path.resolve(__dirname, "..", "..", "frontend", "src", "assets", filename),
    // Relative to backendRoot
    path.resolve(backendRoot, "..", "frontend", "src", "assets", filename),
  ];

  const candidates = [
    // Explicit override wins if configured
    ...(process.env.EMAIL_LOGO_PATH ? [process.env.EMAIL_LOGO_PATH] : []),
    // Email-specific logo: the brand mark flattened onto a solid white
    // background, so dark-mode clients cannot make the wordmark disappear.
    ...logoCandidates(EMAIL_LOGO_FILE),
    // Fallback to the original transparent logo if the email asset was not
    // deployed, so the template still sends with a logo.
    ...logoCandidates(FALLBACK_LOGO_FILE),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0]; // return best guess for logging even if missing
}

function getWebsiteUrl(): string {
  return (process.env.WEBSITE_URL || DEFAULT_WEBSITE_URL).replace(/\/+$/, "");
}

function getBackendUrl(): string {
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");
}

function getNotificationRecipient(): string | null {
  const recipient = (process.env.NOTIFICATION_EMAIL || "").trim();
  return recipient || null;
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
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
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
  } else if (path.basename(logoPath).toLowerCase() === FALLBACK_LOGO_FILE) {
    console.warn(
      `[emailService] Email logo ${EMAIL_LOGO_FILE} not found; using transparent fallback ${logoPath}. ` +
      "The logo may be hard to see in dark-mode email clients."
    );
  }

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: [...logoAttachment, ...(params.attachments || [])],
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

export function wrapEmailLayout(title: string, bodyHtml: string, footerExtraHtml = ""): string {
  const websiteUrl = getWebsiteUrl();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(title)}</title>
  <style type="text/css">
    :root {
      color-scheme: light only;
      supported-color-schemes: light;
    }

    /* Reassert the original light palette in clients that honor dark CSS.
       The logo image itself already has a solid white background baked in. */
    @media (prefers-color-scheme: dark) {
      .email-container,
      .email-header,
      .email-content { background-color: #ffffff !important; }
      .email-container { border-color: #e5e7eb !important; }
      .email-header { border-bottom-color: #f0f0f0 !important; }
      .email-footer { background-color: #fafafa !important; border-top-color: #eeeeee !important; color: #6b7280 !important; }
      .email-brand-bar,
      .email-button { background-color: ${BRAND_RED} !important; }
      .email-heading,
      .email-panel-title { color: #111827 !important; }
      .email-text { color: #374151 !important; }
      .email-text-soft { color: #4b5563 !important; }
      .email-text-dark { color: #1a1a1a !important; }
      .email-muted { color: #6b7280 !important; }
      .email-footer-strong { color: #1a1a1a !important; }
      .email-link,
      .email-brand-text { color: ${BRAND_RED} !important; }
      .email-button-link { color: #ffffff !important; }
      .email-panel { background-color: #f9fafb !important; border-color: #e5e7eb !important; }
      .email-logo { background-color: #ffffff !important; }
    }

    /* Outlook.com and the Outlook mobile apps mark recolored elements with
       data-ogsc / data-ogsb. Restore the same light palette there. */
    [data-ogsc] .email-container,
    [data-ogsb] .email-container,
    [data-ogsc] .email-header,
    [data-ogsb] .email-header,
    [data-ogsc] .email-content,
    [data-ogsb] .email-content { background-color: #ffffff !important; }
    [data-ogsc] .email-container,
    [data-ogsb] .email-container { border-color: #e5e7eb !important; }
    [data-ogsc] .email-header,
    [data-ogsb] .email-header { border-bottom-color: #f0f0f0 !important; }
    [data-ogsc] .email-footer,
    [data-ogsb] .email-footer { background-color: #fafafa !important; border-top-color: #eeeeee !important; color: #6b7280 !important; }
    [data-ogsc] .email-brand-bar,
    [data-ogsb] .email-brand-bar,
    [data-ogsc] .email-button,
    [data-ogsb] .email-button { background-color: ${BRAND_RED} !important; }
    [data-ogsc] .email-heading,
    [data-ogsb] .email-heading,
    [data-ogsc] .email-panel-title,
    [data-ogsb] .email-panel-title { color: #111827 !important; }
    [data-ogsc] .email-text,
    [data-ogsb] .email-text { color: #374151 !important; }
    [data-ogsc] .email-text-soft,
    [data-ogsb] .email-text-soft { color: #4b5563 !important; }
    [data-ogsc] .email-text-dark,
    [data-ogsb] .email-text-dark { color: #1a1a1a !important; }
    [data-ogsc] .email-muted,
    [data-ogsb] .email-muted { color: #6b7280 !important; }
    [data-ogsc] .email-footer-strong,
    [data-ogsb] .email-footer-strong { color: #1a1a1a !important; }
    [data-ogsc] .email-link,
    [data-ogsb] .email-link,
    [data-ogsc] .email-brand-text,
    [data-ogsb] .email-brand-text { color: ${BRAND_RED} !important; }
    [data-ogsc] .email-button-link,
    [data-ogsb] .email-button-link { color: #ffffff !important; }
    [data-ogsc] .email-panel,
    [data-ogsb] .email-panel { background-color: #f9fafb !important; border-color: #e5e7eb !important; }
    [data-ogsc] .email-logo,
    [data-ogsb] .email-logo { background-color: #ffffff !important; }
  </style>
</head>
<body class="email-body" style="margin:0;padding:0;font-family:'Poppins','Inter',Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-outer" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-container" bgcolor="#ffffff" style="max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td class="email-brand-bar" bgcolor="${BRAND_RED}" style="background-color:${BRAND_RED};height:6px;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="email-header" bgcolor="#ffffff" style="padding:24px 28px 16px;border-bottom:1px solid #f0f0f0;">
              <a href="${websiteUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="cid:${LOGO_CID}" alt="Tarius Technology" height="32" class="email-logo" style="display:block;border:0;max-width:220px;height:auto;background-color:#ffffff;" />
              </a>
            </td>
          </tr>
          <tr>
            <td class="email-content" bgcolor="#ffffff" style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td class="email-footer" bgcolor="#fafafa" style="padding:20px 28px;background-color:#fafafa;border-top:1px solid #eeeeee;font-size:12.5px;line-height:1.6;color:#6b7280;">
              <strong class="email-footer-strong" style="color:#1a1a1a;">Tarius Technology Pte. Ltd.</strong><br />
              20 Sin Ming Lane, #07-54, Midview City, Singapore 573968<br />
              Phone: +65 6694 3186 &nbsp;|&nbsp;
              <a href="${websiteUrl}" target="_blank" class="email-link" style="color:${BRAND_RED};text-decoration:none;">${websiteUrl}</a>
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
    <h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">We have received your enquiry</h1>
    <p class="email-text" style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#374151;">
      Dear ${escapeHtml(params.name)},
    </p>
    <p class="email-text" style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#374151;">
      Thank you for reaching out to <strong>Tarius Technology Pte. Ltd.</strong> Our engineering team has received your enquiry and will review your requirements and respond shortly.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-panel" bgcolor="#f9fafb" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
      <tr>
        <td class="email-text" style="padding:16px 18px;font-size:13.5px;line-height:1.6;color:#374151;">
          <div class="email-panel-title" style="font-weight:600;color:#111827;margin-bottom:8px;">Submitted Details</div>
          <div><strong>Name:</strong> ${escapeHtml(params.name)}</div>
          <div><strong>Company:</strong> ${escapeHtml(params.company || "—")}</div>
          <div><strong>Phone:</strong> ${escapeHtml(params.phone || "—")}</div>
          <div><strong>Email:</strong> ${escapeHtml(params.email)}</div>
          <div style="margin-top:8px;"><strong>Message:</strong><br />${escapeHtml(params.message).replace(/\n/g, "<br />")}</div>
        </td>
      </tr>
    </table>
    <p class="email-text-soft" style="margin:0;font-size:14px;line-height:1.6;color:#4b5563;">
      In the meantime, feel free to explore our products and services at <a href="${websiteUrl}" target="_blank" class="email-link" style="color:${BRAND_RED};text-decoration:none;font-weight:500;">${websiteUrl}</a>.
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
    <h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">Thank you for subscribing</h1>
    <p class="email-text" style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#374151;">
      Thank you for subscribing to <strong>Tarius Technology Pte. Ltd.</strong> updates with <strong>${escapeHtml(params.email)}</strong>.
    </p>
    <p class="email-text" style="margin:0 0 20px;font-size:14.5px;line-height:1.65;color:#374151;">
      You will receive company news, semiconductor &amp; solar equipment announcements, and technical service updates.
    </p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
      <tr>
        <td class="email-button" bgcolor="${BRAND_RED}" style="background-color:${BRAND_RED};border-radius:999px;">
          <a href="${websiteUrl}" target="_blank" class="email-button-link" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
            Visit Our Website
          </a>
        </td>
      </tr>
    </table>
  `;
  const footerExtraHtml = `
    <div style="margin-top:10px;">
      No longer wish to receive these updates?
      <a href="${unsubscribeUrl}" target="_blank" class="email-link" style="color:${BRAND_RED};text-decoration:underline;">Unsubscribe here</a>.
    </div>
  `;

  await sendHtmlEmail({
    to: params.email,
    subject,
    html: wrapEmailLayout(subject, bodyHtml, footerExtraHtml),
    emailType: "newsletter_subscription",
  });
}

export async function sendAdminContactNotification(params: {
  inquiryId?: number;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  message: string;
  attachmentName?: string | null;
  attachmentBuffer?: Buffer | null;
  attachmentMimeType?: string | null;
}) {
  const recipient = getNotificationRecipient();
  if (!recipient) {
    console.warn("[emailService] NOTIFICATION_EMAIL is not configured; skipping admin contact notification.");
    return;
  }

  const websiteUrl = getWebsiteUrl();
  const adminPortalUrl = `${websiteUrl}/admin`;
  const subject = `New Contact Enquiry from ${params.name}`;
  const bodyHtml = `
    <div class="email-brand-text" style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${BRAND_RED};margin-bottom:8px;">
      Admin Notification
    </div>
    <h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">New Contact Form Submission</h1>
    <p class="email-text" style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#374151;">
      A new enquiry has been submitted through the Tarius Technology website.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-panel" bgcolor="#f9fafb" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
      <tr>
        <td class="email-text" style="padding:16px 18px;font-size:13.5px;line-height:1.6;color:#374151;">
          <div class="email-panel-title" style="font-weight:600;color:#111827;margin-bottom:8px;">Customer Details</div>
          ${params.inquiryId ? `<div><strong>Enquiry ID:</strong> #${params.inquiryId}</div>` : ""}
          <div><strong>Name:</strong> ${escapeHtml(params.name)}</div>
          <div><strong>Company:</strong> ${escapeHtml(params.company || "—")}</div>
          <div><strong>Phone:</strong> ${escapeHtml(params.phone || "—")}</div>
          <div><strong>Email:</strong> <a href="mailto:${escapeHtml(params.email)}" class="email-link" style="color:${BRAND_RED};text-decoration:none;">${escapeHtml(params.email)}</a></div>
          ${params.attachmentName ? `<div><strong>Attachment:</strong> ${escapeHtml(params.attachmentName)}</div>` : ""}
          <div style="margin-top:8px;"><strong>Message:</strong><br />${escapeHtml(params.message).replace(/\n/g, "<br />")}</div>
        </td>
      </tr>
    </table>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
      <tr>
        <td class="email-button" bgcolor="${BRAND_RED}" style="background-color:${BRAND_RED};border-radius:999px;">
          <a href="${adminPortalUrl}" target="_blank" class="email-button-link" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
            View in Admin Portal
          </a>
        </td>
      </tr>
    </table>
  `;

  const attachments =
    params.attachmentName && params.attachmentBuffer
      ? [
          {
            filename: params.attachmentName,
            content: params.attachmentBuffer,
            contentType: params.attachmentMimeType || undefined,
          },
        ]
      : undefined;

  await sendHtmlEmail({
    to: recipient,
    subject,
    html: wrapEmailLayout(subject, bodyHtml),
    emailType: "contact_enquiry",
    attachments,
  });
}

export async function sendAdminSubscriberNotification(params: { email: string }) {
  const recipient = getNotificationRecipient();
  if (!recipient) {
    console.warn("[emailService] NOTIFICATION_EMAIL is not configured; skipping admin subscriber notification.");
    return;
  }

  const websiteUrl = getWebsiteUrl();
  const adminPortalUrl = `${websiteUrl}/admin`;
  const subject = `New Newsletter Subscriber: ${params.email}`;
  const bodyHtml = `
    <div class="email-brand-text" style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${BRAND_RED};margin-bottom:8px;">
      Admin Notification
    </div>
    <h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">New Newsletter Subscription</h1>
    <p class="email-text" style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#374151;">
      A new user has subscribed to Tarius Technology updates.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-panel" bgcolor="#f9fafb" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px;">
      <tr>
        <td class="email-text" style="padding:16px 18px;font-size:13.5px;line-height:1.6;color:#374151;">
          <div class="email-panel-title" style="font-weight:600;color:#111827;margin-bottom:8px;">Subscriber Details</div>
          <div><strong>Email:</strong> <a href="mailto:${escapeHtml(params.email)}" class="email-link" style="color:${BRAND_RED};text-decoration:none;">${escapeHtml(params.email)}</a></div>
        </td>
      </tr>
    </table>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
      <tr>
        <td class="email-button" bgcolor="${BRAND_RED}" style="background-color:${BRAND_RED};border-radius:999px;">
          <a href="${adminPortalUrl}" target="_blank" class="email-button-link" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
            View in Admin Portal
          </a>
        </td>
      </tr>
    </table>
  `;

  await sendHtmlEmail({
    to: recipient,
    subject,
    html: wrapEmailLayout(subject, bodyHtml),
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
        <div class="email-brand-text" style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${BRAND_RED};margin-bottom:8px;">
          ${escapeHtml(label)}
        </div>
        <h1 class="email-heading" style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">${escapeHtml(params.title)}</h1>
        ${
          params.description
            ? `<p class="email-text" style="margin:0 0 20px;font-size:14.5px;line-height:1.65;color:#374151;">${escapeHtml(params.description)}</p>`
            : ""
        }
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 8px;">
          <tr>
            <td class="email-button" bgcolor="${BRAND_RED}" style="background-color:${BRAND_RED};border-radius:999px;">
              <a href="${websiteUrl}" target="_blank" class="email-button-link" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
                View on Website
              </a>
            </td>
          </tr>
        </table>
      `;
      const footerExtraHtml = `
        <div style="margin-top:10px;">
          No longer wish to receive these updates?
          <a href="${unsubscribeUrl}" target="_blank" class="email-link" style="color:${BRAND_RED};text-decoration:underline;">Unsubscribe here</a>.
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
