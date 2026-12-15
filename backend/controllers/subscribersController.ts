import type { Request, Response } from "express";
import { pool } from "../config/db.js";
import { verifyRecaptchaToken } from "../utils/recaptcha.js";
import { sendAdminSubscriberNotification, sendNewsletterSubscriptionAck } from "../utils/emailService.js";

export async function getSubscribers(_req: Request, res: Response) {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM subscribers ORDER BY created_at DESC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch subscribers",
    });
  }
}

export async function createSubscriber(req: Request, res: Response) {
  const check = await verifyRecaptchaToken(req.body?.recaptchaToken, "newsletter_subscribe", req);
  if (!check.ok) {
    res.status(400).json({ success: false, message: check.message });
    return;
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    res.status(400).json({ success: false, message: "Valid email address is required" });
    return;
  }

  try {
    await pool.query("ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'subscribed'");
    const existing = await pool.query("SELECT * FROM subscribers WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      if (existing.rows[0].status === "unsubscribed") {
        const { rows } = await pool.query(
          "UPDATE subscribers SET status = 'subscribed', created_at = NOW() WHERE email = $1 RETURNING *",
          [email]
        );
        void sendNewsletterSubscriptionAck({ email }).catch((err) => {
          console.error("[subscribers] Failed to send subscription acknowledgement email:", err);
        });
        void sendAdminSubscriberNotification({ email }).catch((err) => {
          console.error("[subscribers] Failed to send admin subscriber notification email:", err);
        });
        res.status(201).json({ success: true, data: rows[0] });
        return;
      }
      res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You are already subscribed.",
      });
      return;
    }
    const { rows } = await pool.query(
      "INSERT INTO subscribers (email, status) VALUES ($1, 'subscribed') RETURNING *",
      [email]
    );
    void sendNewsletterSubscriptionAck({ email }).catch((err) => {
      console.error("[subscribers] Failed to send subscription acknowledgement email:", err);
    });
    void sendAdminSubscriberNotification({ email }).catch((err) => {
      console.error("[subscribers] Failed to send admin subscriber notification email:", err);
    });
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to subscribe",
    });
  }
}

export async function deleteSubscriber(req: Request, res: Response) {
  try {
    const { rows } = await pool.query(
      "DELETE FROM subscribers WHERE id = $1 RETURNING *",
      [req.params.id]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Subscriber not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete subscriber",
    });
  }
}

export async function unsubscribeSubscriber(req: Request, res: Response) {
  const email = typeof req.query?.email === "string" ? req.query.email.trim().toLowerCase() : "";
  if (!email) {
    res.status(400).send("<h2>Invalid unsubscribe request.</h2>");
    return;
  }
  try {
    await pool.query("ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'subscribed'");
    await pool.query("UPDATE subscribers SET status = 'unsubscribed' WHERE email = $1", [email]);
    res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Unsubscribed — Tarius Technology</title></head>
<body style="font-family:Poppins,Inter,Arial,sans-serif;background:#f4f4f5;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;">
  <div style="max-width:460px;background:#fff;padding:32px;border-radius:14px;border:1px solid #e5e7eb;text-align:center;">
    <h2 style="margin:0 0 10px;color:#111827;">Unsubscribed Successfully</h2>
    <p style="margin:0 0 20px;color:#4b5563;font-size:14.5px;line-height:1.6;">
      <strong>${email.replace(/</g, "&lt;")}</strong> has been removed from Tarius Technology newsletter updates.
    </p>
    <a href="https://tariustechnology.com/" style="display:inline-block;padding:10px 20px;border-radius:999px;background:#ef0715;color:#fff;text-decoration:none;font-weight:600;font-size:14px;">Return to Website</a>
  </div>
</body>
</html>`);
  } catch {
    res.status(500).send("<h2>Unable to process unsubscribe request.</h2>");
  }
}
