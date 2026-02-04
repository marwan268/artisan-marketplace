import { model, Schema } from "mongoose";
import validator from "validator";
import type { UserDocument } from "./user.types.ts";

const userSchema = new Schema<UserDocument>(
  {
    firstName: {
      type: String,
      required: [true, "your name is required"],
    },
    lastName: {
      type: String,
      required: [true, "your lastname is required"],
    },
    email: {
      type: String,
      required: [true, "your email is required"],
      unique: true,
      validate: [validator.isEmail, "please provide a valid email address"],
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
      required: [true, "password is required"],
      minlength: 8,
      select: false,
    },
    passwordConfirm: {
      type: String,
      required: [true, "please confirm your password"],
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
  },
);

export const User = model("User", userSchema);
