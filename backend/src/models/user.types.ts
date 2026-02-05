import { Document } from "mongoose";

export interface UserDocument extends Document {
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  role: "user" | "artisan" | "admin";

  password: string;

  isVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;

  passwordChangedAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  createdAt?: Date;
  updatedAt?: Date;

  // Methods
  createEmailVerificationToken(): Promise<string>;
}
