import type { Request, Response } from "express";
import { verifyRecaptchaToken } from "../utils/recaptcha";
import { clearAdminSession, issueAdminSession } from "../middleware/adminSession.js";

export async function adminLogin(req: Request, res: Response) {
  try {
    const { email, password, recaptchaToken } = req.body ?? {};

    const recaptchaResult = await verifyRecaptchaToken(recaptchaToken, "admin_login", req);
    if (!recaptchaResult.ok) {
      res.status(400).json({ success: false, message: recaptchaResult.message || "reCAPTCHA verification failed" });
      return;
    }

    const expectedEmail = process.env.ADMIN_EMAIL;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedEmail || !expectedPassword) {
      res.status(500).json({ success: false, message: "Admin credentials not configured" });
      return;
    }

    if (email === expectedEmail && password === expectedPassword) {
      issueAdminSession(res);
      res.json({ success: true, message: "Authenticated" });
      return;
    }
    res.status(401).json({ success: false, message: "Invalid email or password" });
  } catch (err) {
    console.error("adminLogin error:", err);
    res.status(500).json({ success: false, message: "Internal server error during login" });
  }
}

export function adminLogout(_req: Request, res: Response) {
  clearAdminSession(res);
  res.json({ success: true, message: "Logged out" });
}
