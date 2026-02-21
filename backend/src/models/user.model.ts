import { model, Schema } from "mongoose";
import validator from "validator";
import type { UserDocument } from "./user.types.ts";
import crypto from "crypto";
import bcrypt from "bcryptjs";

const userSchema = new Schema<UserDocument>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Please provide a valid email"],
    },
    language: {
      type: String,
      enum: ["en", "fr", "ar"],
      default: "en",
    },
    profileImage: {
      type: String,
      default: "default.jpg",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    specialty: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    locationCoordinates: {
      lat: {
        type: Number,
        min: -90,
        max: 90,
      },
      lng: {
        type: Number,
        min: -180,
        max: 180,
      },
    },
    role: {
      type: String,
      enum: ["user", "artisan", "admin"],
      default: "user",
    },
    artisanVerificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function (this: UserDocument) {
        return this.role === "artisan" ? "pending" : "approved";
      },
      index: true,
    },
    artisanVerificationDocumentUrl: {
      type: String,
      trim: true,
    },
    artisanVerificationReviewedAt: {
      type: Date,
    },
    artisanVerificationReviewNote: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    artisanVerificationReviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: String,
    emailVerificationExpires: Date,
    verificationEmailRequestCount: {
      type: Number,
      default: 0,
    },
    verificationEmailRequestWindowStart: Date,
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    products: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    favoriteProducts: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
  },
  {
    timestamps: true,
  },
);

userSchema.virtual("orderCount", {
  ref: "Order",
  localField: "_id",
  foreignField: "user",
  count: true,
});

userSchema.virtual("reviewCount", {
  ref: "Review",
  localField: "_id",
  foreignField: "user",
  count: true,
});

userSchema.methods.createEmailVerificationToken =
  async function (): Promise<string> {
    // Generate random token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Hash token and save to database
    this.emailVerificationToken = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    // expiration in 24
    this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.save({ validateBeforeSave: false });

    return verificationToken;
  };

// Optionally add method to compare passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to check if password changed after token was issued
userSchema.methods.changedPasswordAfter = function (
  JWTTimestamp: number,
): boolean {
  if (this.passwordChangedAt) {
    const changedTimestamp = Math.floor(
      this.passwordChangedAt.getTime() / 1000,
    );
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

userSchema.methods.createPasswordResetToken =
  async function (): Promise<string> {
    const resetToken = crypto.randomBytes(32).toString("hex");

    this.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.save({ validateBeforeSave: false });

    return resetToken;
  };

export const User = model("User", userSchema);
