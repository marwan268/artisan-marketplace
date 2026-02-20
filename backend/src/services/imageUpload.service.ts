import cloudinary from "../config/cloudinary.config.js";
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

export interface UploadedImage {
  url: string;
  publicId: string;
}

class ImageUploadService {
  /**
   * Upload multiple images to Cloudinary
   */
  async uploadImages(files: Express.Multer.File[]): Promise<UploadedImage[]> {
    try {
      const uploadPromises = files.map((file) => this.uploadSingleImage(file));
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error("Error uploading multiple images:", error);
      throw new Error("Failed to upload images");
    }
  }

  /**
   * Upload a single image to Cloudinary
   */
  async uploadSingleImage(file: Express.Multer.File): Promise<UploadedImage> {
    try {
      // If using multer-storage-cloudinary, the file is already uploaded
      // and contains cloudinary info in file.path or file.filename

      // Check if file is already uploaded by multer-storage-cloudinary
      if ((file as any).path) {
        return {
          url: (file as any).path,
          publicId: (file as any).filename || (file as any).public_id,
        };
      }

      // Manual upload if not using cloudinary storage
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "product-images",
            transformation: [{ width: 1000, height: 1000, crop: "limit" }],
          },
          (
            error: UploadApiErrorResponse | undefined,
            result: UploadApiResponse | undefined,
          ) => {
            if (error) {
              reject(error);
            } else if (result) {
              resolve({
                url: result.secure_url,
                publicId: result.public_id,
              });
            } else {
              reject(new Error("Upload failed - no result returned"));
            }
          },
        );

        // Create a readable stream from the file buffer
        const { Readable } = require("stream");
        const readableStream = Readable.from(file.buffer);
        readableStream.pipe(uploadStream);
      });
    } catch (error) {
      console.error("Error uploading single image:", error);
      throw new Error("Failed to upload image");
    }
  }

  /**
   * Delete an image from Cloudinary
   */
  async deleteImage(publicId: string): Promise<boolean> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result.result === "ok";
    } catch (error) {
      console.error("Error deleting image:", error);
      return false;
    }
  }

  /**
   * Delete multiple images from Cloudinary
   */
  async deleteImages(publicIds: string[]): Promise<boolean[]> {
    try {
      const deletePromises = publicIds.map((publicId) =>
        this.deleteImage(publicId),
      );
      return await Promise.all(deletePromises);
    } catch (error) {
      console.error("Error deleting multiple images:", error);
      throw new Error("Failed to delete images");
    }
  }

  /**
   * Extract public ID from Cloudinary URL
   */
  extractPublicIdFromUrl(url: string): string | null {
    const regex = /\/v\d+\/(.+)\.\w+$/;
    const match = url.match(regex);
    return match ? match[1] || null : null;
  }
}

export default new ImageUploadService();
