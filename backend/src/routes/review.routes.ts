// routes/review.routes.ts
import express from "express";
import {
  addReplyToReview,
  createReview,
  deleteReviewAdmin,
  deleteReview,
  getAdminReviews,
  getProductReviews,
  getReviewEligibility,
  getReview,
  getUserReviews,
  toggleLikeReview,
  updateReview,
} from "../controller/review.controller.ts";
import {
  protect,
  requireAdmin,
  requireVerified,
} from "../middlewares/auth.middleware.ts";
import {
  createReviewSchema,
  replyReviewSchema,
  updateReviewPayloadSchema,
} from "../schemas/review.schema.ts";
import { validate } from "../middlewares/validate.ts";
import { upload } from "../config/cloudinary.config.ts";

const router = express.Router();

// Public routes (no authentication required)
router.get("/product/:productId", getProductReviews); // Get reviews for a product
router.get(
  "/product/:productId/eligibility",
  protect,
  requireVerified,
  getReviewEligibility,
);

// Admin moderation routes
router.get("/admin", protect, requireVerified, requireAdmin, getAdminReviews);
router.delete(
  "/admin/:id",
  protect,
  requireVerified,
  requireAdmin,
  deleteReviewAdmin,
);
router.get("/:id", getReview); // Get single review

// Protected routes (require authentication)
router.post(
  "/",
  protect,
  requireVerified,
  upload.array("images", 5),
  validate(createReviewSchema),
  createReview,
);

router.patch(
  "/:id",
  protect,
  requireVerified,
  upload.array("images", 5),
  validate(updateReviewPayloadSchema),
  updateReview,
);

router.delete("/:id", protect, requireVerified, deleteReview);

router.get("/user/my-reviews", protect, requireVerified, getUserReviews);

router.post(
  "/:id/reply",
  protect,
  requireVerified,
  validate(replyReviewSchema),
  addReplyToReview,
);

router.post("/:id/like", protect, requireVerified, toggleLikeReview);

export default router;
