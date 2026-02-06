import express from "express";
import {
  login,
  resendVerificationEmail,
  signup,
  verifyEmail,
} from "../controller/auth.controller.ts";
import { validate } from "../middlewares/validate.ts";
import {
  loginSchema,
  resendVerificationSchema,
  signUpSchema,
} from "../validators/auth.validator.ts";

const router = express.Router();

router.post("/signup", validate(signUpSchema), signup);
router.post("/login", validate(loginSchema), login);
router.get("/verify-email/:token", verifyEmail);
router.post(
  "/resend-verification",
  validate(resendVerificationSchema),
  resendVerificationEmail,
);

export default router;
