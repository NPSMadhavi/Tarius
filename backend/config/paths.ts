import path from "path";
import fs from "fs";
import dotenv from "dotenv";

/**
 * The backend package root, regardless of which directory the process was
 * started from.
 *
 * In development this file lives in `<repo>/backend/config`.
 * After `tsc` it lives in `<repo>/backend/dist/config`, so the parent folder
 * (`dist`) must be skipped as well.
 */
const configParentDir = path.resolve(__dirname, "..");
export const backendRoot =
  path.basename(configParentDir) === "dist"
    ? path.resolve(configParentDir, "..")
    : configParentDir;

// Load the backend .env deterministically. Using the backend root (instead of
// process.cwd()) matters on Plesk, where the process working directory is not
// guaranteed to be the backend directory.
dotenv.config({ path: path.resolve(backendRoot, ".env") });

/**
 * Single source of truth for the uploads directory. Both static file serving
 * and the upload API must use this value, otherwise uploaded files are written
 * to one directory and served from another.
 *
 * `UPLOADS_DIR` can be set to an absolute, persistent path on production
 * servers (for example a directory outside the deployment folder).
 */
export const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(backendRoot, "uploads");

export const frontendDistDir = path.resolve(backendRoot, "..", "frontend", "dist");

export function ensureUploadsDir(): string {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  return uploadsDir;
}
