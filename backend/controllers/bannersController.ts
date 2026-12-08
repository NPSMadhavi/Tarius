import type { Request, Response } from "express";
import { pool } from "../config/db.js";
import { notifyAllSubscribers } from "../utils/emailService.js";

async function ensureBannersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS banners (
      id SERIAL PRIMARY KEY,
      image_url TEXT NOT NULL,
      width INT,
      height INT,
      is_shown BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

export async function getBanners(_req: Request, res: Response) {
  try {
    await ensureBannersTable();
    const { rows } = await pool.query("SELECT * FROM banners ORDER BY created_at DESC");
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch banners",
    });
  }
}

export async function createBanner(req: Request, res: Response) {
  const { image_url, width, height } = req.body;
  if (!image_url) {
    res.status(400).json({ success: false, message: "image_url is required" });
    return;
  }
  try {
    await ensureBannersTable();
    const { rows } = await pool.query(
      "INSERT INTO banners (image_url, width, height) VALUES ($1, $2, $3) RETURNING *",
      [image_url, width || null, height || null]
    );
    void notifyAllSubscribers({
      type: "banner",
      title: "New Announcement & Event Banner",
      description: "A new announcement banner has been published on Tarius Technology. Visit our website to view the latest updates.",
    }).catch(() => {});
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create banner",
    });
  }
}

export async function updateBanner(req: Request, res: Response) {
  const { id } = req.params;
  const { is_shown, image_url, width, height } = req.body;
  try {
    await ensureBannersTable();
    if (is_shown === true) {
      await pool.query("UPDATE banners SET is_shown = false WHERE id <> $1", [id]);
    }
    const { rows } = await pool.query(
      `UPDATE banners
       SET is_shown = COALESCE($1, is_shown),
           image_url = COALESCE($2, image_url),
           width = COALESCE($3, width),
           height = COALESCE($4, height)
       WHERE id = $5
       RETURNING *`,
      [
        typeof is_shown === "boolean" ? is_shown : null,
        image_url || null,
        width || null,
        height || null,
        id,
      ]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Banner not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update banner",
    });
  }
}

export async function deleteBanner(req: Request, res: Response) {
  const { id } = req.params;
  try {
    await ensureBannersTable();
    const { rowCount } = await pool.query("DELETE FROM banners WHERE id = $1", [id]);
    if (!rowCount) {
      res.status(404).json({ success: false, message: "Banner not found" });
      return;
    }
    res.json({ success: true, message: "Banner deleted" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete banner",
    });
  }
}
