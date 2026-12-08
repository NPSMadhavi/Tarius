import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { initDatabase } from "./config/db.js";
import apiRoutes from "./routes/apiRoutes.js";

dotenv.config();

const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use("/uploads/enquiries", (_req, res) => {
  res.sendStatus(404);
});
app.use("/uploads", express.static(uploadsDir));

app.get("/", (_req, res) => {
  res.send("Tarius Technology Backend Running");
});

app.use("/api", apiRoutes);

app.listen(PORT, async () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  await initDatabase();
});
