import { model, Schema } from "mongoose";
import validator from "validator";
import type { UserDocument } from "./user.types.ts";
import crypto from "crypto";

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
    profileImage: {
      type: String,
      default: "default.jpg",
    },
    role: {
      type: String,
      enum: ["user", "artisan", "admin"],
      default: "user",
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
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
  },
);

userSchema.methods.createEmailVerificationToken =
  async function (): Promise<string> {
    // Generate random token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Hash token and save to database
    this.emailVerificationToken = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    // expiration (24h)
    this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.save({ validateBeforeSave: false });

    return verificationToken;
  };

export const User = model("User", userSchema);
