import express from "express";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  getCategoryProducts,
  updateCategory,
} from "../controller/category.controller.ts";
import {
  protect,
  requireAdmin,
  requireVerified,
} from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.ts";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../schemas/category.schema.ts";

const router = express.Router();

// Public routes
router.get("/", getCategories); // List all categories
router.get("/:id", getCategory); // Get single category
router.get("/:id/products", getCategoryProducts); // Get products in category

// Protected routes (Admin only)
router.post(
  "/",
  protect,
  requireVerified,
  requireAdmin,
  validate(createCategorySchema),
  createCategory,
);

router.patch(
  "/:id",
  protect,
  requireVerified,
  requireAdmin,
  validate(updateCategorySchema),
  updateCategory,
);

router.delete("/:id", protect, requireVerified, requireAdmin, deleteCategory);

export default router;
