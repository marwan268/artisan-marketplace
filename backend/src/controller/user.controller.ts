import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.ts";

interface AuthRequest extends Request {
  user?: any;
}

// Helper to hide sensitive fields
const sanitizeUser = (user: any) => {
  if (!user) return user;
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  delete obj.emailVerificationToken;
  delete obj.passwordResetToken;
  delete obj.__v;
  return obj;
};

// GET /users  -> Get All Users (admin)
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("+role"); // password is already select:false
    res.status(200).json({
      status: "success",
      results: users.length,
      data: { users: users.map(sanitizeUser) },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch users",
    });
  }
};

// GET /users/:id  -> Get User (admin)
export const getUser = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("+role");

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch user",
    });
  }
};

// POST /users  -> Create User (admin)
export const createUser = async (
  req: Request<
    {},
    {},
    {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      role?: "user" | "artisan" | "admin";
    }
  >,
  res: Response,
) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: "failed",
        message: "User with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: role || "user",
      isVerified: true, // admin-created users can be auto-verified if you prefer
    });

    res.status(201).json({
      status: "success",
      message: "User created successfully",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to create user",
    });
  }
};

// PATCH /users/:id  -> Update User (admin)
export const updateUser = async (
  req: Request<
    { id: string },
    {},
    Partial<{
      firstName: string;
      lastName: string;
      email: string;
      profileImage: string;
      profileImagePublicId: string;
      role: "user" | "artisan" | "admin";
      isVerified: boolean;
    }>
  >,
  res: Response,
) => {
  try {
    const { id } = req.params;

    // Never allow password changes here
    const disallowedFields = ["password", "passwordResetToken", "passwordChangedAt"];
    disallowedFields.forEach((field) => delete (req.body as any)[field]);

    const user = await User.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    }).select("+role");

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "User updated successfully",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update user",
    });
  }
};

// DELETE /users/:id  -> Delete User (admin)
export const deleteUser = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete user",
    });
  }
};

// GET /users/me  -> Get Current User
export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;

    const user = await User.findById(userId).select("+role");

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch current user",
    });
  }
};

// PATCH /users/me  -> Update Current User (no password here)
export const updateCurrentUser = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const userId = req.user?._id;

    // Fields allowed to update by self
    const allowedFields = [
      "firstName",
      "lastName",
      "profileImage",
      "profileImagePublicId",
    ];
    const updates: Record<string, unknown> = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("+role");

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Update current user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update profile",
    });
  }
};

// DELETE /users/me  -> Delete Current User
export const deleteCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;

    await User.findByIdAndDelete(userId);

    res.status(200).json({
      status: "success",
      message: "Your account has been deleted",
    });
  } catch (error) {
    console.error("Delete current user error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete your account",
    });
  }
};
