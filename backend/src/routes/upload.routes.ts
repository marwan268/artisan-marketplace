import express from "express";
import { getProfileImageUploadSignature } from "../controller/upload.controller.ts";
import { protect } from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.post("/profile-image/signature", protect, getProfileImageUploadSignature);

export default router;
