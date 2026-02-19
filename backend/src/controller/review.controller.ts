import type { Request, Response } from "express";
import { Types } from "mongoose";
import type {
  CreateReviewInput,
  ReplyReviewInput,
  UpdateReviewInput,
} from "../schemas/review.schema.ts";
import { Product } from "../models/product.model.ts";
import { Review } from "../models/review.model.ts";
import { Order } from "../models/order.model.ts";

// Create a review
export const createReview = async (
  req: Request<{}, {}, CreateReviewInput>,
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

    const { product, rating, comment, images, order: orderId } = req.body;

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

    // Check if review is a verified purchase (optional)
    let isVerifiedPurchase = false;
    if (orderId) {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
        "orderItems.product": product,
        isDelivered: true,
      });

      if (order) {
        isVerifiedPurchase = true;
      }
    }

    // Create review
    const review = await Review.create({
      product,
      user: userId,
      rating,
      comment,
      images,
      isVerifiedPurchase,
      order: orderId,
    } as any);

    // Populate user and product details
    await review.populate([
      { path: "user", select: "firstName lastName" },
      { path: "product", select: "name images" },
    ]);

    res.status(201).json({
      status: "success",
      message: isVerifiedPurchase
        ? "Verified review added successfully"
        : "Review added successfully",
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

// Update a review
export const updateReview = async (
  req: Request<{ id: string }, {}, UpdateReviewInput>,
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

    // Update review
    Object.assign(review, req.body);
    await review.save();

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

    await review.deleteOne();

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
