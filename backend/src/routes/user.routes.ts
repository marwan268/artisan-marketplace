import express from "express";
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getCurrentUser,
  updateCurrentUser,
  deleteCurrentUser,
} from "../controller/user.controller.ts";
import { protect, requireAdmin } from "../middlewares/auth.middleware.ts";
import { upload } from "../config/cloudinary.config.ts";

const router = express.Router();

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

router
  .route("/:id")
  .get(protect, requireAdmin, getUser) // GET  Get User
  .patch(protect, requireAdmin, updateUser) // PATCH Update User
  .delete(protect, requireAdmin, deleteUser); // DEL  Delete User

export default router;
