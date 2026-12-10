import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { ensureUploadsDir, frontendDistDir, uploadsDir } from "./config/paths.js";
import { initDatabase } from "./config/db.js";
import apiRoutes from "./routes/apiRoutes.js";

ensureUploadsDir();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));

// Uploaded enquiry attachments live in the database, never on disk.
app.use(["/uploads/enquiries", "/api/uploads/enquiries"], (_req, res) => {
  res.sendStatus(404);
});

// Serve product/service images from the same directory the upload API writes
// to. The `/api/uploads` alias keeps images reachable on deployments whose
// reverse proxy only forwards `/api/*` to Node.
const uploadStaticOptions = { fallthrough: true, index: false, maxAge: "7d" };
app.use("/uploads", express.static(uploadsDir, uploadStaticOptions));
app.use("/api/uploads", express.static(uploadsDir, uploadStaticOptions));

app.use("/api", apiRoutes);

if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
}

app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
    return next();
  }
  const indexHtml = path.join(frontendDistDir, "index.html");
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return res.status(200).send("Tarius Technology Backend Running");
});

app.listen(PORT, async () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  await initDatabase();
});
