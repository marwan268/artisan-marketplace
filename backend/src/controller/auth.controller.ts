import { type Request, type Response } from "express";
import { User } from "../models/user.model.ts";
import type {
  LoginInput,
  ResendVerificationInput,
  SignUpInput,
} from "../validators/auth.validator.ts";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendVerificationEmail } from "../utils/email.utils.ts";
import { generateToken } from "../utils/jwt.utils.ts";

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

    // Generate verification token
    const verificationToken = await user.createEmailVerificationToken();

    // Send verification email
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

export const verifyEmail = async (
  req: Request<{ token: string }>,
  res: Response,
) => {
  try {
    const { token } = req.params;

    console.log(token);

    if (!token) {
      return res.status(400).json({
        status: "failed",
        message: "verification token is required",
      });
    }

    // Hash the token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: new Date() },
    });

    console.log(user);

    if (!user) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid or expired verification token",
      });
    }

    // Mark user as verified and clear verification fields
    user.isVerified = true;
    user.emailVerificationToken = undefined as any;
    user.emailVerificationExpires = undefined as any;
    await user.save();

    // Generate new full-access token
    const authToken = generateToken(user._id.toString());

    res.status(200).json({
      status: "success",
      message: "Email verified successfully",
      token: authToken,
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        },
      },
    });
  } catch (error) {
    console.error("Email verification error: ", error);

    res.status(500).json({
      status: "error",
      message: "An error occurred during email verification",
    });
  }
};

export const resendVerificationEmail = async (
  req: Request<{}, {}, ResendVerificationInput>,
  res: Response,
) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        status: "failed",
        message: "Email is required",
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        status: "failed",
        message: "Email is already verified",
      });
    }

    // Generate verification token
    const verificationToken = await user.createEmailVerificationToken();

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    res.status(200).json({
      status: "success",
      message: "Verification email sent successfully",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to resend verification email",
    });
  }
};

export const login = async (
  req: Request<{}, {}, LoginInput>,
  res: Response,
) => {
  try {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
      return res.status(400).json({
        status: "failed",
        message: "Please provide email and password",
      });
    }

    // 2) Find user and select password explicitly
    const user = await User.findOne({ email }).select("+password");

    // 3) Check if user exists && password is correct
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        status: "failed",
        message: "Incorrect email or password",
      });
    }

    // 4) Generate JWT token
    const token = generateToken(user._id, user.isVerified);

    // 5) Remove password from output
    user.password = undefined as any;

    res.status(200).json({
      status: "success",
      token,
      data: {
        user,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      status: "error",
      message: "Login failed. Please try again later.",
    });
  }
};
