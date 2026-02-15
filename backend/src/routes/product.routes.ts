import express from "express";

import {
  createProductSchema,
  updateProductSchema,
} from "../schemas/product.schema.ts";
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  getProductsByCategory,
  getProductsBySeller,
  updateProduct,
} from "../controller/product.controller.ts";
import { protect, requireVerified } from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.ts";

const router = express.Router();

// Public routes (no authentication required)
router.get("/", getProducts); // List all products with filters
router.get("/:id", getProduct); // Get single product by ID
router.get("/category/:categoryId", getProductsByCategory); // Get products by category

// Protected routes (require authentication)
router.post(
  "/",
  protect,
  requireVerified,
  validate(createProductSchema),
  createProduct,
);

router.patch(
  "/:id",
  protect,
  requireVerified,
  validate(updateProductSchema),
  updateProduct,
);

router.delete("/:id", protect, requireVerified, deleteProduct);

// Get products by current logged-in seller
router.get(
  "/seller/my-products",
  protect,
  requireVerified,
  getProductsBySeller,
);

export default router;
