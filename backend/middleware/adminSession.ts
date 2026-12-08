import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const COOKIE_NAME = "tarius_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function getSigningSecret(): string {
  return process.env.ADMIN_SESSION_SECRET?.trim() || "";
}

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/api",
  };
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function issueAdminSession(res: Response): void {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("Admin session signing secret is not configured");
  }

  const expiresAt = String(Date.now() + SESSION_TTL_MS);
  res.cookie(COOKIE_NAME, `${expiresAt}.${sign(expiresAt, secret)}`, {
    ...getCookieOptions(),
    maxAge: SESSION_TTL_MS,
  });
}

export function clearAdminSession(res: Response): void {
  res.clearCookie(COOKIE_NAME, getCookieOptions());
}

function hasValidAdminSession(req: Request): boolean {
  const secret = getSigningSecret();
  if (!secret) return false;

  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return false;

  const token = cookie.slice(COOKIE_NAME.length + 1);
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const expiresAt = token.slice(0, separator);
  const suppliedSignature = Buffer.from(token.slice(separator + 1), "base64url");
  const expectedSignature = Buffer.from(sign(expiresAt, secret), "base64url");
  if (
    suppliedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(suppliedSignature, expectedSignature)
  ) {
    return false;
  }

  const expiresAtMs = Number(expiresAt);
  return Number.isSafeInteger(expiresAtMs) && expiresAtMs > Date.now();
}

export function requireAdminSession(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!hasValidAdminSession(req)) {
    res.status(401).json({ success: false, message: "Admin authentication required" });
    return;
  }
  next();
}
