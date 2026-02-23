import express from "express";

import {
  createProductSchema,
  updateProductSchema,
} from "../schemas/product.schema.ts";
import {
  createProduct,
  deleteProduct,
  deleteProductAdmin,
  getProductSearchSuggestions,
  getProduct,
  getProducts,
  getProductsByCategory,
  getProductsBySeller,
  updateProduct,
} from "../controller/product.controller.ts";
import {
  protect,
  requireAdmin,
  requireArtisanOrAdmin,
  requireVerified,
} from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.ts";
import { upload } from "../config/cloudinary.config.ts";

const router = express.Router();

// Public routes (no authentication required)
router.get("/", getProducts); // List all products with filters
router.get("/search/suggestions", getProductSearchSuggestions);
router.get("/:id", getProduct); // Get single product by ID
router.get("/category/:categoryId", getProductsByCategory); // Get products by category

// Protected routes (require authentication)
router.post(
  "/",
  protect,
  requireVerified,
  upload.array("images", 10),
  validate(createProductSchema),
  createProduct,
);

router.patch(
  "/:id",
  protect,
  requireVerified,
  upload.array("images", 10),
  validate(updateProductSchema),
  updateProduct,
);

router.delete(
  "/:id",
  protect,
  requireVerified,
  requireArtisanOrAdmin,
  deleteProduct,
);

// Admin Can delete any Products
router.delete(
  "/admin/:id",
  protect,
  requireVerified,
  requireAdmin,
  deleteProductAdmin, // Special admin version
);

// Get products by current logged-in seller
router.get(
  "/seller/my-products",
  protect,
  requireVerified,
  getProductsBySeller,
);

export default router;
