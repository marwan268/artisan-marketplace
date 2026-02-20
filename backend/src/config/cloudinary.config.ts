import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

// Validate environment variables
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  throw new Error(
    "Missing Cloudinary environment variables. Please check your .env file.",
  );
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const imageMimes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

const artisanProofMimes = [...imageMimes, "application/pdf"];

const createFileFilter =
  (allowedMimes: string[], errorMessage: string) =>
  (
    _req: Express.Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback,
  ) => {
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
      return;
    }

    cb(new Error(errorMessage));
  };

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => {
    return {
      folder: "product-images",
      allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
      public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
      transformation: [{ width: 1000, height: 1000, crop: "limit" }],
    };
  },
});

const artisanProofStorage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => {
    return {
      folder: "artisan-verification-documents",
      resource_type: "auto",
      allowed_formats: ["jpg", "jpeg", "png", "gif", "webp", "pdf"],
      public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
    };
  },
});

// Existing upload used by products/profile images.
export const upload = multer({
  storage: imageStorage,
  fileFilter: createFileFilter(
    imageMimes,
    "Invalid file type. Only JPEG, PNG, GIF, and WEBP images are allowed.",
  ),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Upload for artisan verification files (image or pdf).
export const uploadArtisanProof = multer({
  storage: artisanProofStorage,
  fileFilter: createFileFilter(
    artisanProofMimes,
    "Invalid file type. Only PDF, JPEG, PNG, GIF, and WEBP files are allowed.",
  ),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export default cloudinary;
