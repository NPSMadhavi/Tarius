import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { initDatabase } from "./config/db.js";
import apiRoutes from "./routes/apiRoutes.js";

const backendRoot = __dirname.endsWith(`${path.sep}dist`)
  ? path.resolve(__dirname, "..")
  : __dirname;

dotenv.config({ path: path.resolve(backendRoot, ".env") });

const uploadsDir = path.resolve(backendRoot, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const frontendDistDir = path.resolve(backendRoot, "..", "frontend", "dist");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use("/uploads/enquiries", (_req, res) => {
  res.sendStatus(404);
});
app.use("/uploads", express.static(uploadsDir));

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
