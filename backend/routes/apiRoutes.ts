import { Router } from "express";
import { pool } from "../config/db.js";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/servicesController.js";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  importProductFromDocument,
  getProductCategories,
  createProductCategory,
  deleteProductCategory,
} from "../controllers/productsController.js";
import {
  getInquiries,
  createInquiry,
  getInquiryAttachment,
  updateInquiryStatus,
  deleteInquiry,
} from "../controllers/inquiriesController.js";
import {
  getSubscribers,
  createSubscriber,
  deleteSubscriber,
  unsubscribeSubscriber,
} from "../controllers/subscribersController.js";
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from "../controllers/bannersController.js";
import { adminLogin, adminLogout } from "../controllers/adminController.js";
import { uploadImage } from "../controllers/uploadController.js";
import { requireAdminSession } from "../middleware/adminSession.js";
import { parseInquiryUpload } from "../middleware/inquiryUpload.js";

const router = Router();

router.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      success: true,
      database: "connected",
      message: "Tarius Technology API is running",
    });
  } catch {
    res.status(200).json({
      success: true,
      database: "disconnected",
      message: "Tarius Technology API is running (database not connected)",
    });
  }
});

router.get("/services", getServices);
router.post("/services", createService);
router.put("/services/:id", updateService);
router.delete("/services/:id", deleteService);

router.get("/products", getProducts);
router.post("/products", createProduct);
router.post("/products/import-document", importProductFromDocument);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);
router.get("/categories", getProductCategories);
router.post("/categories", createProductCategory);
router.delete("/categories/:name", deleteProductCategory);

router.get("/inquiries", requireAdminSession, getInquiries);
router.post("/inquiries", parseInquiryUpload, createInquiry);
router.get("/inquiries/:id/attachment", requireAdminSession, getInquiryAttachment);
router.patch("/inquiries/:id", requireAdminSession, updateInquiryStatus);
router.delete("/inquiries/:id", requireAdminSession, deleteInquiry);

router.get("/subscribers", getSubscribers);
router.post("/subscribers", createSubscriber);
router.get("/unsubscribe", unsubscribeSubscriber);

// Banners
router.get("/banners", getBanners);
router.post("/banners", createBanner);
router.patch("/banners/:id", updateBanner);
router.delete("/banners/:id", deleteBanner);
router.delete("/subscribers/:id", deleteSubscriber);

router.post("/admin/login", adminLogin);
router.post("/admin/logout", adminLogout);
router.get("/admin/session", requireAdminSession, (_req, res) => {
  res.json({ success: true });
});
router.post("/upload", uploadImage);

export default router;
