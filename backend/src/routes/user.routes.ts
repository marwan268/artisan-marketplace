import express from "express";
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getPublicArtisans,
  getPublicArtisanById,
  getCurrentUser,
  getCurrentUserFavorites,
  updateCurrentUser,
  toggleCurrentUserFavorite,
  deleteCurrentUser,
  getArtisanVerificationRequests,
  reviewArtisanVerification,
} from "../controller/user.controller.ts";
import { protect, requireAdmin } from "../middlewares/auth.middleware.ts";
import { upload } from "../config/cloudinary.config.ts";

const router = express.Router();

// Public artisans directory
router.get("/artisans", getPublicArtisans);
router.get("/artisans/:id", getPublicArtisanById);

// Artisan verification queue (admin)
router.get(
  "/artisan-verifications",
  protect,
  requireAdmin,
  getArtisanVerificationRequests,
);

// Users (admin)
router
  .route("/")
  .get(protect, requireAdmin, getUsers) // GET  Get All Users
  .post(protect, requireAdmin, createUser); // POST Create User

// Current user
router
  .route("/me")
  .get(protect, getCurrentUser) // GET  Get Current User
  .patch(protect, upload.single("profileImage"), updateCurrentUser) // PATCH Update Current User
  .delete(protect, deleteCurrentUser); // DEL  Delete Current User
router.get("/me/favorites", protect, getCurrentUserFavorites);
router.patch("/me/favorites/:productId", protect, toggleCurrentUserFavorite);

router
  .route("/:id")
  .get(protect, requireAdmin, getUser) // GET  Get User
  .patch(protect, requireAdmin, updateUser) // PATCH Update User
  .delete(protect, requireAdmin, deleteUser); // DEL  Delete User

router.patch(
  "/:id/artisan-verification",
  protect,
  requireAdmin,
  reviewArtisanVerification,
);

export default router;
