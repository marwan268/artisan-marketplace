import { Document } from "mongoose";

export interface UserDocument extends Document {
  firstName: string;
  lastName: string;
  email: string;
  profileImage: string;
  role: "user" | "artisan" | "admin";

  password: string;
  passwordConfirm?: string;

  passwordChangedAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}
