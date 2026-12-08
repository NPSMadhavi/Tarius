import type { Request } from "express";

export async function verifyRecaptchaToken(
  token: unknown,
  expectedAction: string,
  _req?: Request
): Promise<{ ok: boolean; message?: string }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secret) {
    // Allow local development when secret key is not yet configured
    return { ok: true };
  }

  if (typeof token !== "string" || !token.trim()) {
    return {
      ok: false,
      message: "reCAPTCHA verification token is missing. Please refresh and try again.",
    };
  }

  const minScore = Number(process.env.RECAPTCHA_MIN_SCORE || 0.5);
  const allowedHosts = (process.env.RECAPTCHA_ALLOWED_HOSTNAMES || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
    });

    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const data = (await response.json()) as {
      success?: boolean;
      score?: number;
      action?: string;
      hostname?: string;
    };

    if (!data.success) {
      return {
        ok: false,
        message: "Security verification failed. Please try again.",
      };
    }

    if (expectedAction && data.action && data.action !== expectedAction) {
      return {
        ok: false,
        message: "Security verification action mismatch. Please try again.",
      };
    }

    if (typeof data.score === "number" && data.score < minScore) {
      return {
        ok: false,
        message: "Request blocked by security check. Please try again.",
      };
    }

    if (
      allowedHosts.length > 0 &&
      data.hostname &&
      !allowedHosts.includes(data.hostname.toLowerCase())
    ) {
      return {
        ok: false,
        message: "Security verification hostname mismatch.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: "Unable to verify security token. Please try again.",
    };
  }
}
