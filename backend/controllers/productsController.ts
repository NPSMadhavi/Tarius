import type { Request, Response } from "express";
import { pool } from "../config/db.js";
import { notifyAllSubscribers } from "../utils/emailService.js";
import { normalizeImageUrl } from "../utils/imageStorage.js";
import { extractPdfImages } from "../utils/pdfImageExtractor.js";

export async function getProductCategories(_req: Request, res: Response) {
  try {
    const { rows } = await pool.query(
      `SELECT name FROM product_categories
       UNION
       SELECT DISTINCT BTRIM(category) AS name
       FROM products
       WHERE BTRIM(category) <> ''
       ORDER BY name`
    );
    res.json({ success: true, data: rows.map((row) => row.name) });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch categories",
    });
  }
}

export async function createProductCategory(req: Request, res: Response) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name) {
    res.status(400).json({ success: false, message: "Category name is required" });
    return;
  }
  if (name.length > 120) {
    res.status(400).json({ success: false, message: "Category name must be 120 characters or fewer" });
    return;
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO product_categories (name) VALUES ($1) ON CONFLICT DO NOTHING RETURNING name",
      [name]
    );
    if (rows.length === 0) {
      res.status(409).json({ success: false, message: "This category already exists" });
      return;
    }
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create category",
    });
  }
}

export async function deleteProductCategory(req: Request, res: Response) {
  const name = typeof req.params.name === "string" ? req.params.name.trim() : "";
  if (!name) {
    res.status(400).json({ success: false, message: "Category name is required" });
    return;
  }

  try {
    const { rows: productsUsingCategory } = await pool.query<{ name: string }>(
      "SELECT name FROM products WHERE LOWER(BTRIM(category)) = LOWER($1) ORDER BY name",
      [name]
    );
    if (productsUsingCategory.length > 0) {
      res.status(409).json({
        success: false,
        message: `Cannot delete this category because these products are using it: ${productsUsingCategory
          .map((product) => product.name)
          .join(", ")}`,
      });
      return;
    }

    const { rows: categoryRows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM product_categories WHERE LOWER(name) <> LOWER($1)",
      [name]
    );
    if (Number(categoryRows[0]?.count || 0) === 0) {
      res.status(409).json({
        success: false,
        message: "At least one category must remain.",
      });
      return;
    }

    const { rows } = await pool.query(
      "DELETE FROM product_categories WHERE LOWER(name) = LOWER($1) RETURNING name",
      [name]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Category not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete category",
    });
  }
}

interface ProductImageItem {
  url: string;
  is_cover?: boolean;
}

/**
 * Normalizes the image list sent by the admin UI. Base64 data URLs (for
 * example images extracted from an uploaded document) are written to the
 * shared uploads directory so they are served as `/uploads/...` URLs in every
 * environment instead of being stored as huge inline strings.
 */
function normalizeProductImages(rawImages: unknown): ProductImageItem[] {
  if (!Array.isArray(rawImages)) return [];

  const normalized: ProductImageItem[] = [];
  for (const item of rawImages) {
    let rawUrl: unknown;
    let isCover = false;

    if (typeof item === "string") {
      rawUrl = item;
    } else if (item && typeof item === "object") {
      const record = item as { url?: unknown; is_cover?: unknown };
      rawUrl = record.url;
      isCover = record.is_cover === true;
    }

    const url = normalizeImageUrl(rawUrl);
    if (url) {
      normalized.push({ url, is_cover: isCover });
    }
  }

  if (normalized.length > 0 && !normalized.some((image) => image.is_cover)) {
    normalized[0] = { ...normalized[0], is_cover: true };
  }

  return normalized;
}

function resolveCoverUrl(images: unknown, fallbackUrl: unknown): string | null {
  if (Array.isArray(images) && images.length > 0) {
    const cover = images.find((img: any) => img && img.is_cover && img.url);
    if (cover?.url) return String(cover.url);
    const first = images.find((img: any) => img && img.url);
    if (first?.url) return String(first.url);
  }
  return typeof fallbackUrl === "string" && fallbackUrl.trim() ? fallbackUrl.trim() : null;
}

export async function getProducts(_req: Request, res: Response) {
  try {
    const { rows } = await pool.query("SELECT * FROM products ORDER BY id DESC");
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch products",
    });
  }
}

export async function createProduct(req: Request, res: Response) {
  const {
    name,
    model,
    category,
    description,
    detailed_description,
    specs,
    image_url,
    images,
    spec_section,
    feature_section,
  } = req.body;
  if (!name) {
    res.status(400).json({ success: false, message: "name is required" });
    return;
  }
  const normalizedImages = normalizeProductImages(images);
  const coverUrl = resolveCoverUrl(normalizedImages, normalizeImageUrl(image_url));
  try {
    const { rows } = await pool.query(
      `INSERT INTO products
        (name, model, category, description, detailed_description, specs, image_url, images, spec_section, feature_section)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb)
       RETURNING *`,
      [
        name,
        model || null,
        category || "Furnace Systems",
        description || "",
        detailed_description || null,
        specs || null,
        coverUrl,
        JSON.stringify(normalizedImages),
        spec_section ? JSON.stringify(spec_section) : null,
        feature_section ? JSON.stringify(feature_section) : null,
      ]
    );
    void notifyAllSubscribers({
      type: "product",
      title: name,
      description: description || "A new product has been added to our catalogue.",
    }).catch(() => {});
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create product",
    });
  }
}

export async function updateProduct(req: Request, res: Response) {
  const { id } = req.params;
  const {
    name,
    model,
    category,
    description,
    detailed_description,
    specs,
    image_url,
    images,
    spec_section,
    feature_section,
  } = req.body;
  const normalizedImages = images !== undefined ? normalizeProductImages(images) : null;
  const normalizedImageUrl = normalizeImageUrl(image_url);
  const coverUrl =
    normalizedImages !== null
      ? resolveCoverUrl(normalizedImages, normalizedImageUrl)
      : normalizedImageUrl;
  try {
    const { rows } = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        model = COALESCE($2, model),
        category = COALESCE($3, category),
        description = COALESCE($4, description),
        detailed_description = COALESCE($5, detailed_description),
        specs = COALESCE($6, specs),
        image_url = $7,
        images = COALESCE($8::jsonb, images),
        spec_section = COALESCE($9::jsonb, spec_section),
        feature_section = COALESCE($10::jsonb, feature_section)
       WHERE id = $11
       RETURNING *`,
      [
        name ?? null,
        model ?? null,
        category ?? null,
        description ?? null,
        detailed_description ?? null,
        specs ?? null,
        coverUrl,
        normalizedImages !== null ? JSON.stringify(normalizedImages) : null,
        spec_section !== undefined ? (spec_section ? JSON.stringify(spec_section) : null) : null,
        feature_section !== undefined ? (feature_section ? JSON.stringify(feature_section) : null) : null,
        id,
      ]
    );
    if (rows.length === 0) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update product",
    });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [
      req.params.id,
    ]);
    if (!rowCount) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }
    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete product",
    });
  }
}

const KNOWN_CATEGORIES = [
  "Furnace Systems",
  "Precision Dispensing",
  "Wafer Cleaning & Drying",
  "Process Control",
  "Gas & Vacuum",
];

function cleanFileNameToTitle(fileName: string): string {
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim() || "Imported Product";
}

function parseDocumentTextToProduct(rawText: string, fileName: string) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let name = "";
  let model = "";
  let category = "";
  let description = "";
  let specs = "";
  const introParagraphs: string[] = [];
  const featureItems: string[] = [];
  const specRows: string[][] = [];
  let inFeatures = false;

  for (const line of lines) {
    const lower = line.toLowerCase();
    // Skip distributor/contact boilerplate
    if (
      /^(authorized\s*distributor|tarius\s*technology|tel\b|phone\b|email\b|website\b|www\.|http|20,?\s*sin\s*ming|midview\s*city|singapore\s*573968)/i.test(
        lower
      )
    ) {
      continue;
    }
    if (!name && /^(product\s*name|name|title)\s*[:\-]\s*(.+)/i.test(line)) {
      name = line.replace(/^(product\s*name|name|title)\s*[:\-]\s*/i, "").trim();
      continue;
    }
    if (!model && /^(model(\s*no\.?|\s*number)?|part\s*no\.?)\s*[:\-]\s*(.+)/i.test(line)) {
      model = line.replace(/^(model(\s*no\.?|\s*number)?|part\s*no\.?)\s*[:\-]\s*/i, "").trim();
      continue;
    }
    if (!category && /^category\s*[:\-]\s*(.+)/i.test(line)) {
      category = line.replace(/^category\s*[:\-]\s*/i, "").trim();
      continue;
    }
    if (!description && /^(short\s*description|summary|overview)\s*[:\-]\s*(.+)/i.test(line)) {
      description = line.replace(/^(short\s*description|summary|overview)\s*[:\-]\s*/i, "").trim();
      continue;
    }
    if (!specs && /^(tags|specs|key\s*specs|highlights)\s*[:\-]\s*(.+)/i.test(line)) {
      specs = line.replace(/^(tags|specs|key\s*specs|highlights)\s*[:\-]\s*/i, "").trim();
      continue;
    }

    if (/^(features|key\s*features|what['’]?s\s*included|benefits|highlights|applications)\s*:?$/i.test(line)) {
      inFeatures = true;
      continue;
    }
    if (/^(specifications|technical\s*specifications|technical\s*data|models\s*&\s*technical\s*data)\s*:?$/i.test(line)) {
      inFeatures = false;
      continue;
    }

    // Detect table-like key: value or key | value rows
    const pipeMatch = line.split("|").map((s) => s.trim()).filter(Boolean);
    if (pipeMatch.length >= 2 && pipeMatch.length <= 4 && !lower.startsWith("http")) {
      specRows.push([pipeMatch[0], pipeMatch.slice(1).join(" | ")]);
      continue;
    }
    const kvMatch = line.match(/^([A-Za-z0-9\s/().-]{2,40})\s*[:\-]\s*(.{2,120})$/);
    if (kvMatch && !lower.startsWith("http")) {
      specRows.push([kvMatch[1].trim(), kvMatch[2].trim()]);
      continue;
    }

    // Bullet points or feature lines go into feature_section
    if (inFeatures || /^[•\-\*▪▸]\s+/.test(line)) {
      const cleaned = line.replace(/^[•\-\*▪▸]\s+/, "").trim();
      if (cleaned.length > 2 && featureItems.length < 12) {
        featureItems.push(cleaned);
      }
      continue;
    }

    if (line.length > 20 && introParagraphs.length < 3) {
      introParagraphs.push(line);
    }
  }

  if (!name || /^series$/i.test(name)) {
    const titleCandidate = lines.find(
      (l) =>
        l.length > 4 &&
        l.length <= 80 &&
        !/^series$/i.test(l) &&
        !/^(authorized\s*distributor|tarius\s*technology|tel\b|phone\b|email\b)/i.test(l) &&
        (/\b(system|valve|controller|furnace|pump|machine|series|unit|module)\b/i.test(l) ||
          /^[A-Z0-9\s\-/]+$/.test(l))
    );
    name = titleCandidate || cleanFileNameToTitle(fileName);
  }

  if (!model) {
    const modelMatch = rawText.match(/\b([A-Z]{1,4}\d{2,4}[A-Z0-9\-]*)\b/);
    if (modelMatch) {
      model = modelMatch[1];
    }
  }

  if (!category) {
    const joined = rawText.toLowerCase();
    const matched = KNOWN_CATEGORIES.find((c) => joined.includes(c.toLowerCase()));
    category = matched || "Furnace Systems";
  }

  if (!description) {
    description = (introParagraphs[0] || "").slice(0, 200);
  }

  // Keep detailed_description concise (up to 2 paragraphs) so the hero section matches the clean layout
  const detailed_description = introParagraphs.slice(0, 2).join("\n\n") || description || null;

  if (!specs && specRows.length > 0) {
    specs = specRows
      .slice(0, 3)
      .map((r) => `${r[0]}: ${r[1]}`)
      .join(", ");
  }

  const spec_section =
    specRows.length > 0
      ? {
          sectionHeading: "Specifications",
          tables: [
            {
              tableTitle: "Models & technical data",
              tableHeading: "MODELS & SPECIFICATIONS",
              columns: ["Parameter", "Specification"],
              rows: specRows.slice(0, 25),
              notes: "",
            },
          ],
        }
      : null;

  const feature_section =
    featureItems.length > 0
      ? {
          sectionHeading: "What's included",
          cards: [
            {
              heading: "Key features & highlights",
              points: featureItems,
            },
          ],
        }
      : null;

  return {
    name,
    model: model || null,
    category,
    description,
    detailed_description,
    specs: specs || null,
    spec_section,
    feature_section,
  };
}

export async function importProductFromDocument(req: Request, res: Response) {
  const { fileName, mimeType, fileData, parseOnly } = req.body as {
    fileName?: string;
    mimeType?: string;
    fileData?: string;
    parseOnly?: boolean;
  };

  if (!fileName || !fileData) {
    res.status(400).json({ success: false, message: "fileName and fileData are required" });
    return;
  }

  try {
    const base64Part = fileData.includes(",") ? fileData.split(",")[1] : fileData;
    const buffer = Buffer.from(base64Part, "base64");
    const lowerName = fileName.toLowerCase();
    const lowerMime = (mimeType || "").toLowerCase();

    let images: string[] = [];
    let extractedText = "";

    if (lowerMime.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(lowerName)) {
      images = [fileData];
      extractedText = cleanFileNameToTitle(fileName);
    } else if (lowerMime === "application/pdf" || lowerName.endsWith(".pdf")) {
      if (
        typeof globalThis.DOMMatrix === "undefined" ||
        typeof globalThis.ImageData === "undefined" ||
        typeof globalThis.Path2D === "undefined"
      ) {
        try {
          const canvas = require("@napi-rs/canvas");
          if (typeof globalThis.DOMMatrix === "undefined" && canvas.DOMMatrix) {
            globalThis.DOMMatrix = canvas.DOMMatrix;
          }
          if (typeof globalThis.ImageData === "undefined" && canvas.ImageData) {
            globalThis.ImageData = canvas.ImageData;
          }
          if (typeof globalThis.Path2D === "undefined" && canvas.Path2D) {
            globalThis.Path2D = canvas.Path2D;
          }
        } catch {
          // Fallback if @napi-rs/canvas native binary is unavailable
          if (typeof globalThis.DOMMatrix === "undefined") {
            (globalThis as Record<string, unknown>).DOMMatrix = class DOMMatrix {
              a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
              constructor(init?: number[] | string) {
                if (Array.isArray(init) && init.length >= 6) {
                  [this.a, this.b, this.c, this.d, this.e, this.f] = init;
                }
              }
            };
          }
        }
      }
      const pdfModule = require("pdf-parse");
      if (typeof pdfModule === "function") {
        const parsed = await pdfModule(buffer);
        extractedText = parsed?.text || "";
      } else if (typeof pdfModule?.default === "function") {
        const parsed = await pdfModule.default(buffer);
        extractedText = parsed?.text || "";
      } else if (typeof pdfModule?.PDFParse === "function") {
        const parser = new pdfModule.PDFParse({ data: buffer });
        const parsed = await parser.getText();
        extractedText = parsed?.text || "";
        if (typeof parser.getImage === "function") {
          try {
            const imgResult = await parser.getImage({ imageThreshold: 60 });
            const extractedImgs: string[] = [];
            for (const page of imgResult?.pages || []) {
              for (const img of page?.images || []) {
                if (
                  img?.dataUrl &&
                  (img.width ?? 100) >= 80 &&
                  (img.height ?? 100) >= 80 &&
                  !extractedImgs.includes(img.dataUrl)
                ) {
                  extractedImgs.push(img.dataUrl);
                }
                if (extractedImgs.length >= 6) break;
              }
              if (extractedImgs.length >= 6) break;
            }
            if (extractedImgs.length > 0) {
              images = extractedImgs;
            }
          } catch {
            // ignore image extraction errors
          }
        }
        if (typeof parser.destroy === "function") {
          await parser.destroy();
        }
      }

      // pdf-parse's image extraction needs the native @napi-rs/canvas module
      // and a recent pdf-parse version. Production servers that are missing
      // either silently return no images, so fall back to reading image
      // XObjects directly from the PDF. This keeps document image import
      // working in local, Plesk and other deployment environments.
      if (images.length === 0) {
        try {
          images = extractPdfImages(buffer).map((image) => image.dataUrl);
        } catch {
          // Keep the text-only result if the fallback cannot parse the file.
        }
      }
    } else if (
      lowerMime.includes("wordprocessingml") ||
      lowerName.endsWith(".docx")
    ) {
      const mammoth = require("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result?.value || "";
      try {
        const extractedImgs: string[] = [];
        await mammoth.convertToHtml(
          { buffer },
          {
            convertImage: mammoth.images.imgElement(async (image: any) => {
              const b64 = await image.read("base64");
              const dataUrl = `data:${image.contentType || "image/png"};base64,${b64}`;
              if (extractedImgs.length < 6 && !extractedImgs.includes(dataUrl)) {
                extractedImgs.push(dataUrl);
              }
              return { src: "" };
            }),
          }
        );
        if (extractedImgs.length > 0) {
          images = extractedImgs;
        }
      } catch {
        // ignore image extraction errors
      }
    } else {
      // Fallback for .txt, .md, .csv, .doc, or any other document format
      extractedText = buffer.toString("utf8").replace(/[^\x20-\x7E\r\n\t]/g, " ");
    }

    const parsedProduct = parseDocumentTextToProduct(extractedText, fileName);

    // Persist extracted base64 images to the uploads directory so both the
    // admin preview and the public site use normal `/uploads/...` URLs. This
    // keeps request payloads small and makes document images behave exactly
    // like manually uploaded images in every environment.
    const imageItems = normalizeProductImages(
      images.map((url, idx) => ({ url, is_cover: idx === 0 }))
    );
    const coverImageUrl =
      imageItems.find((image) => image.is_cover)?.url || imageItems[0]?.url || null;

    if (parseOnly) {
      res.status(200).json({
        success: true,
        data: {
          ...parsedProduct,
          image_url: coverImageUrl,
          images: imageItems,
        },
      });
      return;
    }

    const { rows } = await pool.query(
      `INSERT INTO products
        (name, model, category, description, detailed_description, specs, image_url, images, spec_section, feature_section)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb)
       RETURNING *`,
      [
        parsedProduct.name,
        parsedProduct.model,
        parsedProduct.category,
        parsedProduct.description,
        parsedProduct.detailed_description,
        parsedProduct.specs,
        coverImageUrl,
        JSON.stringify(imageItems),
        parsedProduct.spec_section ? JSON.stringify(parsedProduct.spec_section) : null,
        parsedProduct.feature_section ? JSON.stringify(parsedProduct.feature_section) : null,
      ]
    );

    void notifyAllSubscribers({
      type: "product",
      title: parsedProduct.name,
      description: parsedProduct.description || "A new product has been added to our catalogue.",
    }).catch(() => {});
    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to import product from document",
    });
  }
}
