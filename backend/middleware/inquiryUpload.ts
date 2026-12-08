import multer from "multer";
import type { RequestHandler } from "express";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const parseMultipartInquiry = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ATTACHMENT_BYTES,
    files: 1,
    fields: 10,
    fieldSize: 64 * 1024,
    parts: 12,
  },
}).single("attachment");

export const parseInquiryUpload: RequestHandler = (req, res, next) => {
  parseMultipartInquiry(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      res.status(tooLarge ? 413 : 400).json({
        success: false,
        message: tooLarge
          ? "Attachment must be 10 MB or smaller"
          : "Invalid enquiry form upload",
      });
      return;
    }

    if (error) {
      next(error);
      return;
    }

    next();
  });
};
