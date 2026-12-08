import type { Request, Response } from "express";
import { pool } from "../config/db.js";

export async function getServices(_req: Request, res: Response) {
  try {
    const { rows } = await pool.query(
      "SELECT id, slug, title, description, image_url, display_order FROM services ORDER BY display_order ASC, id ASC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch services",
    });
  }
}

export async function createService(req: Request, res: Response) {
  const { slug, title, description, image_url, display_order } = req.body;
  if (!slug || !title || !description) {
    res.status(400).json({ success: false, message: "slug, title, and description are required" });
    return;
  }
  try {
    const { rows } = await pool.query(
      "INSERT INTO services (slug, title, description, image_url, display_order) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [slug, title, description, image_url || null, display_order ?? 0]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create service",
    });
  }
}

export async function updateService(req: Request, res: Response) {
  const { id } = req.params;
  const { title, description, image_url, display_order } = req.body;
  try {
    const { rows } = await pool.query(
      "UPDATE services SET title = COALESCE($1, title), description = COALESCE($2, description), image_url = COALESCE($3, image_url), display_order = COALESCE($4, display_order) WHERE id = $5 RETURNING *",
      [title ?? null, description ?? null, image_url ?? null, display_order ?? null, id]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Service not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update service",
    });
  }
}

export async function deleteService(req: Request, res: Response) {
  try {
    const { rowCount } = await pool.query("DELETE FROM services WHERE id = $1", [
      req.params.id,
    ]);
    if (!rowCount) {
      res.status(404).json({ success: false, message: "Service not found" });
      return;
    }
    res.json({ success: true, message: "Service deleted" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete service",
    });
  }
}
