import { type Request, type Response } from "express";
import { User } from "../models/user.model.ts";
import type { SignUpInput } from "../validators/auth.validator.ts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendVerificationEmail } from "../utils/email.utils.ts";

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET!, {
    expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any, // Type assertion
  });
};

export const signup = async (
  req: Request<{}, {}, SignUpInput>,
  res: Response,
) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: "failed",
        message: "User with this email already exists",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user (passwordConfirm is already validated but not saved)
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      isVerified: false,
    });

    // Generate token
    const token = generateToken(user._id.toString());

    //
    const verificationToken = await user.createEmailVerificationToken();

    // // Send verification email
    await sendVerificationEmail(email, verificationToken);

    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
    };

    res.status(201).json({
      status: "success",
      message:
        "User registered successfully! Please check your email to verify your account.",
      token,
      data: {
        user: userResponse,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({ message: "Signup failed" });
  }
};
