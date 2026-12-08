import type { Request, Response } from "express";
import fs from "fs";
import path from "path";

export function uploadImage(req: Request, res: Response) {
  const { filename, dataUrl } = req.body as {
    filename?: string;
    dataUrl?: string;
  };

  if (!dataUrl || typeof dataUrl !== "string") {
    res.status(400).json({ success: false, message: "dataUrl is required" });
    return;
  }

  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
  if (!match) {
    res.status(400).json({ success: false, message: "Invalid image dataUrl" });
    return;
  }

  const ext = match[1] === "jpeg" ? "jpg" : match[1].replace(/\+xml$/, "");
  const baseName = (filename || "image")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const outName = `${Date.now()}_${baseName}.${ext}`;
  const uploadsDir = path.resolve(process.cwd(), "uploads");

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  fs.writeFileSync(path.join(uploadsDir, outName), Buffer.from(match[2], "base64"));
  res.status(201).json({ success: true, url: `/uploads/${outName}` });
}
