import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/user.model.ts";
import { Product } from "../models/product.model.ts";
import imageUploadService from "../services/imageUpload.service.ts";
import type { AuthRequest } from "../types/auth-request.types.ts";

const inferCoordinatesFromLocation = (
  location?: string,
): { lat: number; lng: number } | undefined => {
  if (!location) return undefined;
  const normalized = location.toLowerCase();

  if (normalized.includes("marrakech")) return { lat: 31.6295, lng: -7.9811 };
  if (normalized.includes("fes")) return { lat: 34.0181, lng: -5.0078 };
  if (normalized.includes("casablanca")) return { lat: 33.5731, lng: -7.5898 };
  if (normalized.includes("tangier")) return { lat: 35.7595, lng: -5.834 };
  if (normalized.includes("rabat")) return { lat: 34.0209, lng: -6.8416 };
  if (normalized.includes("agadir")) return { lat: 30.4278, lng: -9.5981 };
  if (normalized.includes("meknes")) return { lat: 33.8935, lng: -5.5473 };
  if (normalized.includes("essaouira")) return { lat: 31.5085, lng: -9.7595 };
  if (normalized.includes("oujda")) return { lat: 34.6814, lng: -1.9086 };
  if (normalized.includes("kenitra")) return { lat: 34.261, lng: -6.5802 };

  return undefined;
};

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

// GET /users/artisans  -> Get Public Artisans Directory
export const getPublicArtisans = async (_req: Request, res: Response) => {
  try {
    const artisans = await User.find({
      role: "artisan",
      isVerified: true,
      artisanVerificationStatus: "approved",
    })
      .select(
        "firstName lastName email profileImage bio specialty location locationCoordinates createdAt",
      )
      .lean();

    const artisanIds = artisans.map((artisan) => artisan._id);
    const stats =
      artisanIds.length > 0
        ? await Product.aggregate([
            {
              $match: {
                isActive: true,
                seller: { $in: artisanIds },
              },
            },
            {
              $group: {
                _id: "$seller",
                productCount: { $sum: 1 },
                averageRating: { $avg: "$ratingsAverage" },
                totalReviews: { $sum: "$ratingsQuantity" },
              },
            },
          ])
        : [];

    const statsMap = new Map(
      stats.map((item) => [
        String(item._id),
        {
          productCount: item.productCount ?? 0,
          averageRating: Number((item.averageRating ?? 0).toFixed(1)),
          totalReviews: item.totalReviews ?? 0,
        },
      ]),
    );

    const data = artisans
      .map((artisan) => {
        const artisanStats = statsMap.get(String(artisan._id));
        const locationCoordinates =
          artisan.locationCoordinates ||
          inferCoordinatesFromLocation(artisan.location);
        return {
          ...artisan,
          locationCoordinates,
          productCount: artisanStats?.productCount ?? 0,
          averageRating: artisanStats?.averageRating ?? 0,
          totalReviews: artisanStats?.totalReviews ?? 0,
        };
      })
      .sort((a, b) => b.productCount - a.productCount);

    res.status(200).json({
      status: "success",
      results: data.length,
      data: { artisans: data },
    });
  } catch (error) {
    console.error("Get public artisans error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch artisans",
    });
  }
};

type ArtisanVerificationStatus = "pending" | "approved" | "rejected";
// GET /users/artisans/:id -> Get a single public artisan profile
export const getPublicArtisanById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid artisan id",
      });
    }

    const artisan = await User.findOne({
      _id: id,
      role: "artisan",
      isVerified: true,
      artisanVerificationStatus: "approved",
    })
      .select(
        "firstName lastName email profileImage bio specialty location locationCoordinates createdAt",
      )
      .lean();

    if (!artisan) {
      return res.status(404).json({
        status: "failed",
        message: "Artisan not found",
      });
    }

    const [stats] = await Product.aggregate([
      {
        $match: {
          isActive: true,
          seller: artisan._id,
        },
      },
      {
        $group: {
          _id: "$seller",
          productCount: { $sum: 1 },
          averageRating: { $avg: "$ratingsAverage" },
          totalReviews: { $sum: "$ratingsQuantity" },
        },
      },
    ]);

    const recentProducts = await Product.find({
      seller: artisan._id,
      isActive: true,
    })
      .select("name images price ratingsAverage ratingsQuantity")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    res.status(200).json({
      status: "success",
      data: {
        artisan: {
          ...artisan,
          locationCoordinates:
            artisan.locationCoordinates ||
            inferCoordinatesFromLocation(artisan.location),
          productCount: stats?.productCount ?? 0,
          averageRating: Number((stats?.averageRating ?? 0).toFixed(1)),
          totalReviews: stats?.totalReviews ?? 0,
          recentProducts,
        },
      },
    });
  } catch (error) {
    console.error("Get public artisan by id error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch artisan profile",
    });
  }
};

// GET /users/artisan-verifications -> List artisan verification requests (admin)
export const getArtisanVerificationRequests = async (
  req: Request<
    {},
    {},
    {},
    {
      status?: string;
      page?: string;
      limit?: string;
      search?: string;
      sort?: "newest" | "oldest" | "name" | "reviewed";
    }
  >,
  res: Response,
) => {
  try {
    const status = req.query.status;
    const allowedStatuses: ArtisanVerificationStatus[] = [
      "pending",
      "approved",
      "rejected",
    ];
    const page = Math.max(parseInt(req.query.page || "1", 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit || "10", 10) || 10, 1),
      50,
    );
    const skip = (page - 1) * limit;
    const rawSearch = (req.query.search || "").trim();
    const search = rawSearch.length > 0 ? rawSearch : null;

    const query: {
      role: "artisan";
      artisanVerificationStatus?: ArtisanVerificationStatus;
      $or?: Array<Record<string, unknown>>;
    } = { role: "artisan" };

    if (status && allowedStatuses.includes(status as ArtisanVerificationStatus)) {
      query.artisanVerificationStatus = status as ArtisanVerificationStatus;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { specialty: regex },
        { location: regex },
      ];
    }

    let sortQuery: string = "-createdAt";
    if (req.query.sort === "oldest") sortQuery = "createdAt";
    if (req.query.sort === "name") sortQuery = "firstName lastName";
    if (req.query.sort === "reviewed") sortQuery = "-artisanVerificationReviewedAt";

    const total = await User.countDocuments(query);

    const artisans = await User.find(query)
      .select(
        "firstName lastName email isVerified profileImage specialty location artisanVerificationStatus artisanVerificationDocumentUrl artisanVerificationReviewNote artisanVerificationReviewedAt createdAt",
      )
      .sort(sortQuery)
      .skip(skip)
      .limit(limit);

    const pages = Math.ceil(total / limit) || 1;

    res.status(200).json({
      status: "success",
      results: artisans.length,
      total,
      page,
      pages,
      data: { artisans: artisans.map(sanitizeUser) },
    });
  } catch (error) {
    console.error("Get artisan verification requests error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch artisan verification requests",
    });
  }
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
      isVerified: true, // auto-verified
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
      bio: string;
      specialty: string;
      location: string;
      locationCoordinates: { lat: number; lng: number };
      language: "en" | "fr" | "ar";
      role: "user" | "artisan" | "admin";
      isVerified: boolean;
    }>
  >,
  res: Response,
) => {
  try {
    const { id } = req.params;

    // Never allow password changes here
    const disallowedFields = [
      "password",
      "passwordResetToken",
      "passwordChangedAt",
    ];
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

// PATCH /users/:id/artisan-verification -> Approve or reject artisan request (admin)
export const reviewArtisanVerification = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const { id } = req.params as { id: string };
    const { status, reviewNote } = req.body as {
      status?: "approved" | "rejected";
      reviewNote?: string;
    };

    if (!status || !["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        status: "failed",
        message: "Status must be either 'approved' or 'rejected'.",
      });
    }

    const user = await User.findById(id).select("+role");

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    if (user.role !== "artisan") {
      return res.status(400).json({
        status: "failed",
        message: "Verification review is only available for artisan accounts.",
      });
    }

    if (!user.artisanVerificationDocumentUrl) {
      return res.status(400).json({
        status: "failed",
        message: "No artisan verification file found for this account.",
      });
    }

    user.artisanVerificationStatus = status;
    const normalizedReviewNote = reviewNote?.trim();
    if (normalizedReviewNote) {
      user.artisanVerificationReviewNote = normalizedReviewNote;
    } else {
      user.set("artisanVerificationReviewNote", undefined);
    }
    user.artisanVerificationReviewedAt = new Date();
    if (req.user?._id) {
      user.artisanVerificationReviewedBy = req.user._id;
    }

    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      status: "success",
      message:
        status === "approved"
          ? "Artisan verification approved."
          : "Artisan verification rejected.",
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error("Review artisan verification error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to review artisan verification request",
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
export const updateCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    // Fields allowed to update by self
    const allowedFields = [
      "firstName",
      "lastName",
      "profileImage",
      "language",
      "bio",
      "specialty",
      "location",
    ];
    const updates: Record<string, unknown> = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Handle profile image upload.
    // upload.single("profileImage") puts the file in req.file.
    const singleFile = req.file;

    // Keep fallback support for other multer configurations using req.files.
    const files = req.files as
      | Express.Multer.File[]
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    let imageFile: Express.Multer.File | undefined = singleFile;

    if (!imageFile && files) {
      // Handle different possible formats of req.files
      if (Array.isArray(files) && files.length > 0) {
        imageFile = files[0];
      } else if (!Array.isArray(files) && files["profileImage"]) {
        imageFile = files["profileImage"][0];
      } else if (!Array.isArray(files) && files["image"]) {
        imageFile = files["image"][0];
      }
    }

    if (imageFile) {
      const uploadedProfileImage =
        await imageUploadService.uploadSingleImage(imageFile);
      updates.profileImage = uploadedProfileImage.url;
    }

    const locationLatRaw = req.body.locationLat;
    const locationLngRaw = req.body.locationLng;
    if (locationLatRaw !== undefined || locationLngRaw !== undefined) {
      const lat = Number(locationLatRaw);
      const lng = Number(locationLngRaw);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        updates.locationCoordinates = { lat, lng };
      }
    }

    // If no updates, return early
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: "failed",
        message: "No valid fields to update",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("+role");

    if (!updatedUser) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      data: { user: sanitizeUser(updatedUser) },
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

// GET /users/me/favorites -> Get current user favorites
export const getCurrentUserFavorites = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    const user = await User.findById(userId).select("favoriteProducts");
    const favoriteIds = (user?.favoriteProducts ?? []).map((id) => String(id));

    if (favoriteIds.length === 0) {
      return res.status(200).json({
        status: "success",
        results: 0,
        data: { favorites: [] },
      });
    }

    const favorites = await Product.find({
      _id: { $in: favoriteIds },
      isActive: true,
    })
      .populate("categories", "name slug")
      .populate("seller", "firstName lastName email profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      results: favorites.length,
      data: { favorites },
    });
  } catch (error) {
    console.error("Get current user favorites error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch favorites",
    });
  }
};

// PATCH /users/me/favorites/:productId -> Toggle current user favorite product
export const toggleCurrentUserFavorite = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const userId = req.user?._id;
    const { productId } = req.params as { productId: string };

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    if (!productId || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid product id",
      });
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    const user = await User.findById(userId).select("favoriteProducts").lean();
    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "User not found",
      });
    }

    const productIdString = String(product._id);
    const hasFavorite = (user.favoriteProducts ?? []).some(
      (id) => String(id) === productIdString,
    );

    if (hasFavorite) {
      await User.findByIdAndUpdate(userId, {
        $pull: { favoriteProducts: product._id },
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { favoriteProducts: product._id },
      });
    }

    const updatedUser = await User.findById(userId)
      .select("favoriteProducts")
      .lean();
    const favoritesCount = updatedUser?.favoriteProducts?.length ?? 0;

    res.status(200).json({
      status: "success",
      message: hasFavorite
        ? "Product removed from favorites"
        : "Product added to favorites",
      data: {
        productId: productIdString,
        isFavorite: !hasFavorite,
        favoritesCount,
      },
    });
  } catch (error) {
    console.error("Toggle current user favorite error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update favorites",
    });
  }
};
