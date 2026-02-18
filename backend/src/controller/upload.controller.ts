import type { Request, Response } from "express";
import crypto from "crypto";

interface AuthRequest extends Request {
  user?: { _id?: string };
}

const PROFILE_UPLOAD_FOLDER = "artisan-marketplace/profiles";

export const getProfileImageUploadSignature = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(500).json({
        status: "error",
        message: "Cloudinary configuration is missing on the server",
      });
    }

    const userId = req.user?._id?.toString();
    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "You must be logged in to upload profile images",
      });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `user_${userId}_${timestamp}`;
    const paramsToSign = `folder=${PROFILE_UPLOAD_FOLDER}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    return res.status(200).json({
      status: "success",
      data: {
        cloudName,
        apiKey,
        folder: PROFILE_UPLOAD_FOLDER,
        publicId,
        timestamp,
        signature,
      },
    });
  } catch (error) {
    console.error("Get profile image upload signature error:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to prepare image upload",
    });
  }
};
