import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.ts";

interface AuthRequest extends Request {
  user?: any;
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    let token: string | undefined;

    // 1) Get token from headers
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        status: "failed",
        message: "You are not logged in. Please log in to get access.",
      });
    }

    // 2) Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      isVerified?: boolean;
      iat?: number; // Issued at (timestamp)
      exp?: number; // Expiration time
    };

    // 3) Check if user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        status: "failed",
        message: "The user belonging to this token no longer exists.",
      });
    }

    // 4) Check if user changed password after token was issued
    if (user.changedPasswordAfter(decoded.iat!)) {
      return res.status(401).json({
        status: "failed",
        message: "User recently changed password. Please log in again.",
      });
    }

    // Grant access
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      status: "failed",
      message: "Invalid token. Please log in again.",
    });
  }
};

export const requireVerified = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      status: "failed",
      message: "Please verify your email address to access this resource.",
    });
  }
  next();
};

// middlewares/auth.middleware.ts (add this function)
export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      status: "failed",
      message: "Access denied. Admin privileges required.",
    });
  }
  next();
};

export const requireArtisanOrAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({
      status: "failed",
      message: "You are not logged in. Please log in to get access.",
    });
  }

  // if (req.user.role !== "admin" || req.user.role !== "artisan") {
  //   return res.status(403).json({
  //     status: "failed",
  //     message: "Access denied. Admin or Artisan privileges required.",
  //   });
  // }

  //   const allowedRoles = ["admin", "artisan"];
  // if (!allowedRoles.includes(req.user.role)) {
  //   return res.status(403).json({
  //     status: "failed",
  //     message: "Access denied. Admin or Artisan privileges required.",
  //   });
  // }
  // next();

  if (req.user.role !== "admin" && req.user.role !== "artisan") {
    return res.status(403).json({
      status: "failed",
      message: "Access denied. Admin or Artisan privileges required.",
    });
  }
  next();
};
