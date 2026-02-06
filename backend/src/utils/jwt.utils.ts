import jwt, { type SignOptions } from "jsonwebtoken";
import { Types } from "mongoose";

interface AuthTokenPayload {
  id: string;
  isVerified: boolean;
}

export const generateToken = (
  userId: Types.ObjectId | string,
  isVerified: boolean = false,
): string => {
  const payload = {
    id: typeof userId === "string" ? userId : userId.toString(),
    isVerified,
  };

  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any, // Type assertion
  };

  return jwt.sign(payload, process.env.JWT_SECRET!, options);
};
