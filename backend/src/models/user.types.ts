import { Document, Types } from "mongoose";
import type { ProductDocument } from "./product.model.ts";
import type { OrderDocument } from "./order.model.ts";
import type { ReviewDocument } from "./review.model.ts";

export interface UserDocument extends Document {
  firstName: string;
  lastName: string;
  email: string;
  language: "en" | "fr" | "ar";
  profileImage?: string;
  bio?: string;
  specialty?: string;
  location?: string;
  locationCoordinates?: {
    lat: number;
    lng: number;
  };
  role: "user" | "artisan" | "admin";
  artisanVerificationStatus: "pending" | "approved" | "rejected";
  artisanVerificationDocumentUrl?: string;
  artisanVerificationReviewedAt?: Date;
  artisanVerificationReviewNote?: string;
  artisanVerificationReviewedBy?: Types.ObjectId | UserDocument;

  password: string;

  isVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  verificationEmailRequestCount: number;
  verificationEmailRequestWindowStart?: Date;

  passwordChangedAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  products: Types.ObjectId[] | ProductDocument[];
  favoriteProducts: Types.ObjectId[] | ProductDocument[];
  orders: Types.ObjectId[] | OrderDocument[];
  reviews: Types.ObjectId[] | ReviewDocument[];

  createdAt?: Date;
  updatedAt?: Date;

  // Instance methods
  createEmailVerificationToken(): Promise<string>;
  createPasswordResetToken(): Promise<string>;
  comparePassword(candidatePassword: string): Promise<boolean>;
  changedPasswordAfter(JWTTimestamp: number): boolean;
}
