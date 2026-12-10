import type { Request, Response } from "express";
import { parseImageDataUrl, storeImageBuffer } from "../utils/imageStorage.js";

export function uploadImage(req: Request, res: Response) {
  const body = (req.body ?? {}) as {
    filename?: unknown;
    fileName?: unknown;
    dataUrl?: unknown;
  };

  // Both spellings are accepted because different admin modules send
  // `filename` and `fileName` respectively.
  const filename =
    typeof body.filename === "string"
      ? body.filename
      : typeof body.fileName === "string"
        ? body.fileName
        : undefined;

  if (!body.dataUrl || typeof body.dataUrl !== "string") {
    res.status(400).json({ success: false, message: "dataUrl is required" });
    return;
  }

  const parsed = parseImageDataUrl(body.dataUrl);
  if (!parsed.ok) {
    if (parsed.reason === "too-large") {
      res.status(413).json({ success: false, message: "Image is too large" });
      return;
    }
    res.status(400).json({ success: false, message: "Invalid image dataUrl" });
    return;
  }

  try {
    const url = storeImageBuffer(parsed.image.buffer, parsed.image.extension, filename);
    res.status(201).json({ success: true, url });
  } catch (error) {
    console.error("Failed to store uploaded image:", error);
    res.status(500).json({ success: false, message: "Failed to save uploaded image" });
  }
}
