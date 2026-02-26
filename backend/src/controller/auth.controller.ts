import { type Request, type Response } from "express";
import { User } from "../models/user.model.ts";
import type { UserDocument } from "../models/user.types.ts";
import type {
  LoginInput,
  ResendVerificationInput,
  SignUpInput,
} from "../validators/auth.validator.ts";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import {
  type FrontendApp,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../utils/email.utils.ts";
import { generateToken } from "../utils/jwt.utils.ts";
import { createNotification } from "../services/notification.service.ts";

const resolveFrontendAppByRole = (role?: string): FrontendApp =>
  role === "artisan" || role === "admin" ? "dashboard" : "store";

export const signup = async (
  req: Request<{}, {}, SignUpInput>,
  res: Response,
) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;
    const isArtisanSignup = role === "artisan";
    const artisanProofFile = req.file as Express.Multer.File | undefined;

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

    if (isArtisanSignup && !artisanProofFile) {
      return res.status(400).json({
        status: "failed",
        message:
          "Artisan proof file is required. Upload a PDF or image for review.",
      });
    }

    const userPayload: Partial<UserDocument> & {
      firstName: string;
      lastName: string;
      email: string;
      role: "user" | "artisan";
      password: string;
      isVerified: boolean;
      artisanVerificationStatus: "pending" | "approved";
    } = {
      firstName,
      lastName,
      email,
      role: isArtisanSignup ? "artisan" : "user",
      password: hashedPassword,
      isVerified: false,
      artisanVerificationStatus: isArtisanSignup ? "pending" : "approved",
    };

    if (isArtisanSignup && artisanProofFile?.path) {
      userPayload.artisanVerificationDocumentUrl = artisanProofFile.path;
    }

    // Create user (passwordConfirm is already validated but not saved)
    const user = await User.create(userPayload);

    const token = isArtisanSignup ? undefined : generateToken(user._id.toString());

    // Generate verification token
    const verificationToken = await user.createEmailVerificationToken();
    const frontendApp = resolveFrontendAppByRole(user.role);

    // Send verification email
    await sendVerificationEmail(email, verificationToken, frontendApp);

    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      language: user.language,
      role: user.role,
      isVerified: user.isVerified,
      artisanVerificationStatus: user.artisanVerificationStatus,
      artisanVerificationDocumentUrl: user.artisanVerificationDocumentUrl,
      createdAt: user.createdAt,
    };

    await createNotification({
      user: user._id.toString(),
      type: "system",
      title: "Welcome to Artisan Marketplace",
      message: "Please verify your email address to unlock all features.",
      entityType: "user",
      entityId: user._id.toString(),
    });

    res.status(201).json({
      status: "success",
      message: isArtisanSignup
        ? "Artisan account submitted successfully. Please verify your email, then wait for admin review of your verification document."
        : "User registered successfully! Please check your email to verify your account.",
      ...(token ? { token } : {}),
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
    user.verificationEmailRequestCount = 0;
    user.verificationEmailRequestWindowStart = undefined as any;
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
          language: user.language,
          role: user.role,
          isVerified: user.isVerified,
          artisanVerificationStatus: user.artisanVerificationStatus,
          artisanVerificationDocumentUrl: user.artisanVerificationDocumentUrl,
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

    const MAX_VERIFICATION_REQUESTS = 3;
    const VERIFICATION_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
    const now = new Date();

    const windowStart = user.verificationEmailRequestWindowStart;
    const isWindowExpired =
      !windowStart || now.getTime() - windowStart.getTime() >= VERIFICATION_WINDOW_MS;

    if (isWindowExpired) {
      user.verificationEmailRequestCount = 0;
      user.verificationEmailRequestWindowStart = now;
    }

    if (user.verificationEmailRequestCount >= MAX_VERIFICATION_REQUESTS) {
      return res.status(429).json({
        status: "failed",
        message:
          "Verification email request limit reached. Please try again later.",
      });
    }

    // Generate verification token
    const verificationToken = await user.createEmailVerificationToken();
    const frontendApp = resolveFrontendAppByRole(user.role);

    // Send verification email
    await sendVerificationEmail(email, verificationToken, frontendApp);

    user.verificationEmailRequestCount += 1;
    user.verificationEmailRequestWindowStart ??= now;
    await user.save({ validateBeforeSave: false });

    await createNotification({
      user: user._id.toString(),
      type: "system",
      title: "Verification email sent",
      message: "We sent a verification email to your inbox.",
      entityType: "user",
      entityId: user._id.toString(),
    });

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
    const { email, password, portal } = req.body;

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

    const isDashboardLogin = portal === "dashboard";
    const isDashboardRole = user.role === "admin" || user.role === "artisan";

    if (isDashboardLogin && !isDashboardRole) {
      return res.status(403).json({
        status: "failed",
        message: "Access denied. Dashboard is available only for admins and artisans.",
      });
    }

    if (
      user.role === "artisan" &&
      user.artisanVerificationStatus !== "approved"
    ) {
      const pendingMessage =
        "Your artisan account is pending admin approval. You can log in after approval.";
      const rejectedMessage =
        "Your artisan verification was rejected.";
      const rejectionReason = user.artisanVerificationReviewNote?.trim() || null;

      return res.status(403).json({
        status: "failed",
        code:
          user.artisanVerificationStatus === "rejected"
            ? "ARTISAN_VERIFICATION_REJECTED"
            : "ARTISAN_VERIFICATION_PENDING",
        message:
          user.artisanVerificationStatus === "rejected"
            ? rejectedMessage
            : pendingMessage,
        ...(user.artisanVerificationStatus === "rejected"
          ? {
              data: {
                artisanVerificationStatus: user.artisanVerificationStatus,
                rejectionReason,
                reviewedAt: user.artisanVerificationReviewedAt || null,
              },
            }
          : {}),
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

// 1. Request Password Reset
export const forgotPassword = async (
  req: Request<{}, {}, { email: string }>,
  res: Response,
) => {
  try {
    const { email } = req.body;

    // 1) Find user by email
    const user = await User.findOne({ email });

    // Don't reveal if user doesn't exist (security best practice)
    if (!user) {
      return res.status(200).json({
        status: "success",
        message: "If an account exists, a password reset link has been sent.",
      });
    }

    // 2) Generate password reset token
    const resetToken = await user.createPasswordResetToken();

    // 4) Send email
    try {
      const frontendApp = resolveFrontendAppByRole(user.role);
      await sendPasswordResetEmail(email, resetToken, frontendApp);

      res.status(200).json({
        status: "success",
        message: "Password reset link sent to your email",
      });
    } catch (emailError) {
      // If email fails, clear the reset token
      user.passwordResetToken = undefined as any;
      user.passwordResetExpires = undefined as any;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        status: "error",
        message: "Error sending email. Please try again later.",
      });
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({
      status: "error",
      message: "An error occurred",
    });
  }
};

// 2. Reset Password (with token)
export const resetPassword = async (
  req: Request<
    { token: string },
    {},
    { password: string; passwordConfirm: string }
  >,
  res: Response,
) => {
  try {
    const { token } = req.params;
    const { password, passwordConfirm } = req.body;

    // 1) Validate passwords match
    if (password !== passwordConfirm) {
      return res.status(400).json({
        status: "failed",
        message: "Passwords do not match",
      });
    }

    // 2) Hash the token from the URL
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // 3) Find user by token and check expiration
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() }, // Check if not expired
    });

    if (!user) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid or expired reset token",
      });
    }

    // 4) Update password and clear reset token
    user.password = await bcrypt.hash(password, 12);
    user.passwordResetToken = undefined as any;
    user.passwordResetExpires = undefined as any;
    user.passwordChangedAt = new Date(Date.now() - 1000); // Track password change

    await user.save();

    // 5) Generate new JWT token (user can login immediately)
    const authToken = generateToken(user._id.toString());

    res.status(200).json({
      status: "success",
      message: "Password reset successful",
      token: authToken,
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          language: user.language,
        },
      },
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({
      status: "error",
      message: "An error occurred",
    });
  }
};

interface AuthRequest extends Request {
  user?: any;
}

// 3. Update Password (for logged-in users)
export const updatePassword = async (
  req: Request<
    {},
    {},
    { currentPassword: string; newPassword: string; newPasswordConfirm: string }
  >,
  res: Response,
) => {
  try {
    const { currentPassword, newPassword, newPasswordConfirm } = req.body;

    // Type assertion for req.user
    const userId = (req as any).user?.id || (req as any).user?._id;

    // 1) Get user from request (protected route)
    const user = await User.findById(userId).select("+password");

    if (!user) {
      return res.status(401).json({
        status: "failed",
        message: "User not found",
      });
    }

    // 2) Check if current password is correct
    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        status: "failed",
        message: "Current password is incorrect",
      });
    }

    // 3) Check if new passwords match
    if (newPassword !== newPasswordConfirm) {
      return res.status(400).json({
        status: "failed",
        message: "New passwords do not match",
      });
    }

    // 4) Update password
    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date(Date.now() - 1000);
    await user.save();

    await createNotification({
      user: user._id.toString(),
      type: "system",
      title: "Password updated",
      message: "Your password was changed successfully. If this wasn't you, secure your account immediately.",
      entityType: "user",
      entityId: user._id.toString(),
    });

    // 5) Generate new token
    const token = generateToken(user._id.toString());

    res.status(200).json({
      status: "success",
      message: "Password updated successfully",
      token,
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          language: user.language,
        },
      },
    });
  } catch (error) {
    console.error("Update password error:", error);
    res.status(500).json({
      status: "error",
      message: "An error occurred",
    });
  }
};
