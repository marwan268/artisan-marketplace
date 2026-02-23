import type { Request, Response } from "express";
import { Types } from "mongoose";
import type {
  CreateReviewInput,
  ReplyReviewInput,
  UpdateReviewPayloadInput,
} from "../schemas/review.schema.ts";
import { Product } from "../models/product.model.ts";
import { Review } from "../models/review.model.ts";
import { Order } from "../models/order.model.ts";
import imageUploadService from "../services/imageUpload.service.ts";
import { createNotification } from "../services/notification.service.ts";
import type { AuthRequest } from "../types/auth-request.types.ts";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Create a review
export const createReview = async (
  req: AuthRequest & Request<{}, {}, CreateReviewInput>,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    const { product, rating, comment } = req.body;
    // Check if product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({
      product,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({
        status: "failed",
        message: "You have already reviewed this product",
      });
    }

    // Enforce delivered purchase before allowing review creation
    const deliveredOrder = await Order.findOne({
      user: userId,
      "orderItems.product": product,
      $or: [{ status: "delivered" }, { isDelivered: true }],
    }).sort({ deliveredAt: -1, createdAt: -1 });

    if (!deliveredOrder) {
      return res.status(403).json({
        status: "failed",
        message: "You can review this product only after delivery",
      });
    }

    const uploadedFiles = Array.isArray(req.files)
      ? (req.files as Express.Multer.File[])
      : [];
    const bodyImageUrls = req.body.images ?? [];

    if (bodyImageUrls.length + uploadedFiles.length > 5) {
      return res.status(400).json({
        status: "failed",
        message: "You can upload up to 5 review images",
      });
    }

    let uploadedImageUrls: string[] = [];
    if (uploadedFiles.length > 0) {
      const uploadedImages =
        await imageUploadService.uploadImages(uploadedFiles);
      uploadedImageUrls = uploadedImages.map((image) => image.url);
    }

    const images = [...bodyImageUrls, ...uploadedImageUrls];

    // Create review
    const review = await Review.create({
      product,
      user: userId,
      rating,
      comment: comment || undefined,
      images: images.length > 0 ? images : undefined,
      isVerifiedPurchase: true,
      order: deliveredOrder._id,
    } as any);

    // Populate user and product details
    await review.populate([
      { path: "user", select: "firstName lastName" },
      { path: "product", select: "name images" },
    ]);

    res.status(201).json({
      status: "success",
      message: "Verified review added successfully",
      data: { review },
    });
  } catch (error: any) {
    console.error("Create review error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "You have already reviewed this product",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Failed to create review",
    });
  }
};

// GET /reviews/product/:productId/eligibility -> Check if current user can review this product
export const getReviewEligibility = async (
  req: Request<{ productId: string }>,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;
    const { productId } = req.params;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    const productExists = await Product.findById(productId).select("_id");
    if (!productExists) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    }).select("_id");

    const purchasedOrder = await Order.findOne({
      user: userId,
      "orderItems.product": productId,
    }).select("_id status isDelivered deliveredAt");

    const deliveredOrder = await Order.findOne({
      user: userId,
      "orderItems.product": productId,
      $or: [{ status: "delivered" }, { isDelivered: true }],
    })
      .sort({ deliveredAt: -1, createdAt: -1 })
      .select("_id deliveredAt status isDelivered");

    const hasPurchased = Boolean(purchasedOrder);
    const hasDeliveredPurchase = Boolean(deliveredOrder);
    const hasReviewed = Boolean(existingReview);
    const canReview = hasDeliveredPurchase && !hasReviewed;

    let reason: string | null = null;
    if (hasReviewed) reason = "already_reviewed";
    else if (!hasPurchased) reason = "not_purchased";
    else if (!hasDeliveredPurchase) reason = "not_delivered";

    res.status(200).json({
      status: "success",
      data: {
        canReview,
        hasPurchased,
        hasDeliveredPurchase,
        hasReviewed,
        reason,
        orderId: deliveredOrder?._id ?? null,
        reviewId: existingReview?._id ?? null,
      },
    });
  } catch (error) {
    console.error("Get review eligibility error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to check review eligibility",
    });
  }
};

// Update a review
export const updateReview = async (
  req: AuthRequest & Request<{ id: string }, {}, UpdateReviewPayloadInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    // Check if user owns the review
    if (review.user.toString() !== userId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "You can only update your own reviews",
      });
    }

    const uploadedFiles = Array.isArray(req.files)
      ? (req.files as Express.Multer.File[])
      : [];
    let uploadedImageUrls: string[] = [];
    if (uploadedFiles.length > 0) {
      const uploadedImages =
        await imageUploadService.uploadImages(uploadedFiles);
      uploadedImageUrls = uploadedImages.map((image) => image.url);
    }

    const existingImagesRaw = req.body.existingImages;
    const existingImages = Array.isArray(existingImagesRaw)
      ? existingImagesRaw
      : typeof existingImagesRaw === "string" && existingImagesRaw.length > 0
        ? [existingImagesRaw]
        : [];

    const nextImages = [...existingImages, ...uploadedImageUrls].slice(0, 5);

    if (existingImages.length + uploadedImageUrls.length > 5) {
      for (const imageUrl of uploadedImageUrls) {
        const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
        if (publicId) {
          await imageUploadService.deleteImage(publicId);
        }
      }
      return res.status(400).json({
        status: "failed",
        message: "You can upload up to 5 review images",
      });
    }

    const previousImages = review.images ?? [];
    const removedImages = previousImages.filter(
      (url) => !existingImages.includes(url),
    );

    if (req.body.rating !== undefined) {
      review.rating = req.body.rating;
    }
    if (req.body.comment !== undefined) {
      review.comment = req.body.comment || undefined;
    }
    review.images = nextImages;

    await review.save();

    // Best-effort cleanup for removed cloudinary images.
    for (const imageUrl of removedImages) {
      const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
      if (publicId) {
        await imageUploadService.deleteImage(publicId);
      }
    }

    // Populate details
    await review.populate([
      { path: "user", select: "firstName lastName" },
      { path: "product", select: "name images" },
    ]);

    res.status(200).json({
      status: "success",
      message: "Review updated successfully",
      data: { review },
    });
  } catch (error: any) {
    console.error("Update review error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update review",
    });
  }
};

// Delete a review
export const deleteReview = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    // Check if user owns the review or is admin/seller
    const isOwner = review.user.toString() === userId?.toString();
    const isProductSeller = false; // You could check if user is the product seller

    if (!isOwner && !isProductSeller) {
      return res.status(403).json({
        status: "failed",
        message: "You can only delete your own reviews",
      });
    }

    const reviewImages = review.images ?? [];
    await Review.findOneAndDelete({ _id: id });

    // Best-effort cleanup for cloudinary images linked to this review.
    for (const imageUrl of reviewImages) {
      const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
      if (publicId) {
        await imageUploadService.deleteImage(publicId);
      }
    }

    res.status(200).json({
      status: "success",
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete review",
    });
  }
};

// Get reviews for a product
export const getProductReviews = async (
  req: Request<
    { productId: string },
    {},
    {},
    {
      page?: string;
      limit?: string;
      sort?: string;
      rating?: string;
      verified?: string;
    }
  >,
  res: Response,
) => {
  try {
    const { productId } = req.params;
    const productObjectId = new Types.ObjectId(productId);
    const {
      page = "1",
      limit = "10",
      sort = "-createdAt",
      rating,
      verified,
    } = req.query;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Build query
    const query: any = { product: productId };

    // Filter by rating
    if (rating) {
      query.rating = parseInt(rating);
    }

    // Filter by verified purchase
    if (verified === "true") {
      query.isVerifiedPurchase = true;
    } else if (verified === "false") {
      query.isVerifiedPurchase = false;
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get reviews
    const reviews = await Review.find(query)
      .populate("user", "firstName lastName")
      .populate({
        path: "replies.user",
        select: "firstName lastName",
      })
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Review.countDocuments(query);

    // Get rating statistics
    const stats = await Review.aggregate([
      { $match: { product: productObjectId } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    // Calculate rating distribution
    const ratingDistribution = Array.from({ length: 5 }, (_, i) => {
      const rating = 5 - i;
      const stat = stats.find((s) => s._id === rating);
      return {
        rating,
        count: stat?.count || 0,
        percentage:
          total > 0 ? Math.round(((stat?.count || 0) / total) * 100) : 0,
      };
    });

    res.status(200).json({
      status: "success",
      results: reviews.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: {
        reviews,
        statistics: {
          totalReviews: total,
          averageRating: product.ratingsAverage,
          ratingDistribution,
          verifiedPurchaseCount: await Review.countDocuments({
            product: productObjectId,
            isVerifiedPurchase: true,
          }),
        },
      },
    });
  } catch (error) {
    console.error("Get product reviews error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch reviews",
    });
  }
};

// Get user's reviews
export const getUserReviews = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    const { page = "1", limit = "10" } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const reviews = await Review.find({ user: userId })
      .populate("product", "name images price")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNum);

    const total = await Review.countDocuments({ user: userId });

    res.status(200).json({
      status: "success",
      results: reviews.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: { reviews },
    });
  } catch (error) {
    console.error("Get user reviews error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch your reviews",
    });
  }
};

// Add reply to a review (seller response)
export const addReplyToReview = async (
  req: Request<{ id: string }, {}, ReplyReviewInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;
    const { comment } = req.body;

    const review = await Review.findById(id).populate("product");

    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    // Check if user is the product seller
    const product = await Product.findById(review.product);
    if (!product || product.seller.toString() !== userId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "Only the product seller can reply to reviews",
      });
    }

    // Check if seller has already replied
    const existingReply = review.replies.find(
      (reply) => reply.user.toString() === userId?.toString(),
    );

    if (existingReply) {
      return res.status(400).json({
        status: "failed",
        message: "You have already replied to this review",
      });
    }

    // Add reply
    review.replies.push({
      user: userId,
      comment,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await review.save();

    if (review.user && review.user.toString() !== userId?.toString()) {
      await createNotification({
        user: review.user.toString(),
        type: "review_reply",
        title: "Seller replied to your review",
        message: "You received a reply on one of your product reviews.",
        entityType: "review",
        entityId: review._id.toString(),
      });
    }

    // Populate reply user details
    await review.populate({
      path: "replies.user",
      select: "firstName lastName",
    });

    res.status(200).json({
      status: "success",
      message: "Reply added successfully",
      data: { review },
    });
  } catch (error) {
    console.error("Add reply error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to add reply",
    });
  }
};

// Like/Unlike a review
export const toggleLikeReview = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;

    if (!userId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid review id",
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    if (!Array.isArray(review.likes)) {
      review.likes = [] as any;
    }

    const userIdString = userId.toString();

    // Check if user already liked the review
    const likeIndex = review.likes.findIndex(
      (likeId) => likeId.toString() === userIdString,
    );

    if (likeIndex === -1) {
      // Add like
      review.likes.push(userId);
      await review.save();

      res.status(200).json({
        status: "success",
        message: "Review liked",
        data: {
          liked: true,
          likeCount: review.likes.length,
        },
      });
    } else {
      // Remove like
      review.likes.splice(likeIndex, 1);
      await review.save();

      res.status(200).json({
        status: "success",
        message: "Review unliked",
        data: {
          liked: false,
          likeCount: review.likes.length,
        },
      });
    }
  } catch (error) {
    console.error("Toggle like error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to toggle like",
    });
  }
};

// Get single review
export const getReview = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id)
      .populate("user", "firstName lastName")
      .populate("product", "name images")
      .populate({
        path: "replies.user",
        select: "firstName lastName",
      });

    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { review },
    });
  } catch (error) {
    console.error("Get review error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch review",
    });
  }
};

// GET /reviews/admin -> Get all reviews for admin moderation
export const getAdminReviews = async (
  req: Request<
    {},
    {},
    {},
    {
      page?: string;
      limit?: string;
      search?: string;
      artisanSearch?: string;
      rating?: string;
      verified?: string;
      sort?: "newest" | "oldest" | "rating_high" | "rating_low";
    }
  >,
  res: Response,
) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit || "10", 10) || 10, 1),
      50,
    );
    const skip = (page - 1) * limit;
    const rawSearch = (req.query.search || "").trim();
    const search = rawSearch.length > 0 ? rawSearch : null;
    const rawArtisanSearch = (req.query.artisanSearch || "").trim();
    const artisanSearch = rawArtisanSearch.length > 0 ? rawArtisanSearch : null;

    const match: Record<string, unknown> = {};

    const rating = Number(req.query.rating);
    if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
      match.rating = rating;
    }

    if (req.query.verified === "true") {
      match.isVerifiedPurchase = true;
    } else if (req.query.verified === "false") {
      match.isVerifiedPurchase = false;
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      rating_high: { rating: -1, createdAt: -1 },
      rating_low: { rating: 1, createdAt: -1 },
    };
    const sortQuery = sortMap[req.query.sort || "newest"] ?? sortMap.newest!;

    const pipeline: any[] = [
      { $match: match },
      {
        $lookup: {
          from: "products",
          localField: "product",
          foreignField: "_id",
          as: "productDoc",
        },
      },
      {
        $unwind: {
          path: "$productDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userDoc",
        },
      },
      {
        $unwind: {
          path: "$userDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "productDoc.seller",
          foreignField: "_id",
          as: "artisanDoc",
        },
      },
      {
        $unwind: {
          path: "$artisanDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      pipeline.push({
        $match: {
          $or: [
            { comment: regex },
            { "productDoc.name": regex },
            { "userDoc.firstName": regex },
            { "userDoc.lastName": regex },
            { "userDoc.email": regex },
            { "artisanDoc.firstName": regex },
            { "artisanDoc.lastName": regex },
            { "artisanDoc.email": regex },
            {
              $expr: {
                $regexMatch: {
                  input: {
                    $concat: [
                      { $ifNull: ["$userDoc.firstName", ""] },
                      " ",
                      { $ifNull: ["$userDoc.lastName", ""] },
                    ],
                  },
                  regex: escapeRegex(search),
                  options: "i",
                },
              },
            },
            {
              $expr: {
                $regexMatch: {
                  input: {
                    $concat: [
                      { $ifNull: ["$artisanDoc.firstName", ""] },
                      " ",
                      { $ifNull: ["$artisanDoc.lastName", ""] },
                    ],
                  },
                  regex: escapeRegex(search),
                  options: "i",
                },
              },
            },
          ],
        },
      });
    }

    if (artisanSearch) {
      const artisanRegex = new RegExp(escapeRegex(artisanSearch), "i");
      pipeline.push({
        $match: {
          $or: [
            { "artisanDoc.firstName": artisanRegex },
            { "artisanDoc.lastName": artisanRegex },
            { "artisanDoc.email": artisanRegex },
            {
              $expr: {
                $regexMatch: {
                  input: {
                    $concat: [
                      { $ifNull: ["$artisanDoc.firstName", ""] },
                      " ",
                      { $ifNull: ["$artisanDoc.lastName", ""] },
                    ],
                  },
                  regex: escapeRegex(artisanSearch),
                  options: "i",
                },
              },
            },
          ],
        },
      });
    }

    pipeline.push(
      {
        $facet: {
          reviews: [
            { $sort: sortQuery },
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: 1,
                id: "$_id",
                rating: 1,
                comment: 1,
                images: { $ifNull: ["$images", []] },
                isVerifiedPurchase: 1,
                likesCount: { $size: { $ifNull: ["$likes", []] } },
                repliesCount: { $size: { $ifNull: ["$replies", []] } },
                createdAt: 1,
                updatedAt: 1,
                product: {
                  _id: "$productDoc._id",
                  id: "$productDoc._id",
                  name: "$productDoc.name",
                  images: { $ifNull: ["$productDoc.images", []] },
                },
                artisan: {
                  _id: "$artisanDoc._id",
                  id: "$artisanDoc._id",
                  firstName: "$artisanDoc.firstName",
                  lastName: "$artisanDoc.lastName",
                  email: "$artisanDoc.email",
                },
                user: {
                  _id: "$userDoc._id",
                  id: "$userDoc._id",
                  firstName: "$userDoc.firstName",
                  lastName: "$userDoc.lastName",
                  email: "$userDoc.email",
                },
              },
            },
          ],
          totalCount: [{ $count: "total" }],
        },
      },
      {
        $project: {
          reviews: 1,
          total: {
            $ifNull: [{ $arrayElemAt: ["$totalCount.total", 0] }, 0],
          },
        },
      },
    );

    const [result] = await Review.aggregate(pipeline);
    const reviews = result?.reviews ?? [];
    const total = result?.total ?? 0;
    const pages = Math.max(1, Math.ceil(total / limit));

    res.status(200).json({
      status: "success",
      results: reviews.length,
      total,
      page,
      pages,
      data: { reviews },
    });
  } catch (error) {
    console.error("Get admin reviews error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch reviews for moderation",
    });
  }
};

// DELETE /reviews/admin/:id -> Delete review (admin)
export const deleteReviewAdmin = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        status: "failed",
        message: "Review not found",
      });
    }

    const reviewImages = review.images ?? [];
    await Review.findOneAndDelete({ _id: id });

    for (const imageUrl of reviewImages) {
      const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
      if (publicId) {
        await imageUploadService.deleteImage(publicId);
      }
    }

    res.status(200).json({
      status: "success",
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Admin delete review error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete review",
    });
  }
};
