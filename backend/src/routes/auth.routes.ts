import express from "express";
import {
  forgotPassword,
  login,
  resendVerificationEmail,
  resetPassword,
  signup,
  updatePassword,
  verifyEmail,
} from "../controller/auth.controller.ts";
import { validate } from "../middlewares/validate.ts";
import {
  forgotPasswordSchema,
  loginSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  signUpSchema,
  updatePasswordSchema,
} from "../validators/auth.validator.ts";
import { protect } from "../middlewares/auth.middleware.ts";
import { uploadArtisanProof } from "../config/cloudinary.config.ts";

const router = express.Router();

router.post(
  "/signup",
  uploadArtisanProof.single("artisanProof"),
  validate(signUpSchema),
  signup,
);
router.post("/login", validate(loginSchema), login);
router.get("/verify-email/:token", verifyEmail);
router.post(
  "/resend-verification",
  validate(resendVerificationSchema),
  resendVerificationEmail,
);

router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.patch(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPassword,
);
router.patch(
  "/update-password",
  protect,
  validate(updatePasswordSchema),
  updatePassword,
);

export default router;
