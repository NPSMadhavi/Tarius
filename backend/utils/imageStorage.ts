import crypto from "crypto";
import fs from "fs";
import path from "path";
import { ensureUploadsDir, uploadsDir } from "../config/paths.js";

/**
 * Maximum decoded size for a single image. The JSON body limit is 15 MB, so an
 * image that is already stored as base64 in a request body will always be
 * smaller than this after decoding; this mainly protects document imports,
 * where images are extracted server-side.
 */
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/avif": "avif",
  "image/tiff": "tiff",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

const ALLOWED_EXTENSIONS = new Set(Object.values(MIME_TO_EXTENSION));

export interface ParsedImage {
  buffer: Buffer;
  extension: string;
  mimeType: string;
}

export type ParseImageResult =
  | { ok: true; image: ParsedImage }
  | { ok: false; reason: "invalid" | "too-large" };

function sanitizeExtension(extension: string): string {
  const cleaned = extension
    .replace(/\+.*$/, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
  return ALLOWED_EXTENSIONS.has(cleaned) ? cleaned : "png";
}

function safeBaseName(filename?: string): string {
  const raw = (filename || "image").replace(/\\/g, "/").split("/").pop() || "image";
  const withoutExtension = raw.replace(/\.[^.]*$/, "");
  const cleaned = withoutExtension
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "image").slice(0, 80);
}

/**
 * Validates and decodes a base64 image data URL.
 */
export function parseImageDataUrl(dataUrl: unknown): ParseImageResult {
  if (typeof dataUrl !== "string") {
    return { ok: false, reason: "invalid" };
  }

  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(dataUrl.trim());
  if (!match) {
    return { ok: false, reason: "invalid" };
  }

  const mimeType = match[1].toLowerCase();
  const base64 = match[2].replace(/\s+/g, "");
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return { ok: false, reason: "invalid" };
  }

  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) {
    return { ok: false, reason: "invalid" };
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return { ok: false, reason: "too-large" };
  }

  const extension =
    MIME_TO_EXTENSION[mimeType] ?? sanitizeExtension(mimeType.split("/")[1] || "png");

  return { ok: true, image: { buffer, extension, mimeType } };
}

/**
 * Writes an image buffer into the shared uploads directory and returns the
 * public, origin-relative URL that Express serves it from.
 */
export function storeImageBuffer(
  buffer: Buffer,
  extension: string,
  baseName?: string
): string {
  ensureUploadsDir();

  // A random suffix keeps concurrent uploads of same-named files from
  // overwriting each other (Date.now() alone can collide).
  const uniquePart = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
  const outName = `${uniquePart}_${safeBaseName(baseName)}.${sanitizeExtension(extension)}`;

  fs.writeFileSync(path.join(uploadsDir, outName), buffer);
  return `/uploads/${outName}`;
}

/**
 * Persists a base64 image data URL and returns its `/uploads/...` URL.
 * Returns null when the value is not a valid image data URL or cannot be saved.
 */
export function storeImageDataUrl(dataUrl: unknown, filename?: string): string | null {
  const parsed = parseImageDataUrl(dataUrl);
  if (!parsed.ok) return null;
  return storeImageBuffer(parsed.image.buffer, parsed.image.extension, filename);
}

/**
 * Normalizes a product/service image value:
 * - base64 data URLs are persisted as files and replaced with `/uploads/...`
 * - existing relative/absolute URLs are returned unchanged
 * - anything else returns null
 */
export function normalizeImageUrl(url: unknown, filename?: string): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^data:/i.test(trimmed)) {
    return storeImageDataUrl(trimmed, filename);
  }
  return trimmed;
}
