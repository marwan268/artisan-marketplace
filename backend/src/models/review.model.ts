// models/review.model.ts
import mongoose, { model, Schema, Document, Types } from "mongoose";
import type { ProductDocument } from "./product.model.ts";
import type { UserDocument } from "./user.types.ts";
import type { OrderDocument } from "./order.model.ts";

export interface ReviewDocument extends Document {
  _id: Types.ObjectId;
  product: Types.ObjectId | ProductDocument;
  user: Types.ObjectId | UserDocument;
  order?: Types.ObjectId | OrderDocument;
  rating: number;
  comment?: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  likes: Types.ObjectId[];
  replies: ReviewReply[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewReply {
  user: Types.ObjectId | UserDocument;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewDocument>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Review must belong to a product"],
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Review must belong to a user"],
      index: true,
    },
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      // Optional: only if review is from a verified purchase
    },
    rating: {
      type: Number,
      required: [true, "Please provide a rating"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, "Comment cannot exceed 1000 characters"],
    },
    images: [
      {
        type: String,
        trim: true,
      },
    ],
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    replies: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        comment: {
          type: String,
          required: [true, "Reply comment is required"],
          trim: true,
          maxlength: [500, "Reply cannot exceed 500 characters"],
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: function (doc, ret: Record<string, any>) {
        delete ret.__v;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: function (doc, ret: Record<string, any>) {
        delete ret.__v;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

// Compound unique index
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ rating: -1, createdAt: -1 });
reviewSchema.index({ product: 1, createdAt: -1 });
reviewSchema.index({ isVerifiedPurchase: 1 });

// Virtual for like count
reviewSchema.virtual("likeCount").get(function () {
  return this.likes.length;
});

// Pre-save hook to update product ratings - FIXED
reviewSchema.post("save", async function () {
  // Get the Review model correctly
  const ReviewModel = mongoose.model<ReviewDocument>("Review");

  // Calculate average rating for the product
  const stats = await ReviewModel.aggregate([
    { $match: { product: this.product } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    const { avgRating, numReviews } = stats[0];

    // Update the product's ratings
    await mongoose.model("Product").findByIdAndUpdate(this.product, {
      ratingsAverage: parseFloat(avgRating.toFixed(1)),
      ratingsQuantity: numReviews,
    });
  }
});

// Pre-delete hook to update product ratings - FIXED (use post('findOneAndDelete') instead of 'remove')
reviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    const ReviewModel = mongoose.model<ReviewDocument>("Review");

    const stats = await ReviewModel.aggregate([
      { $match: { product: doc.product } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      const { avgRating, numReviews } = stats[0];

      await mongoose.model("Product").findByIdAndUpdate(doc.product, {
        ratingsAverage: parseFloat(avgRating.toFixed(1)),
        ratingsQuantity: numReviews,
      });
    } else {
      // If no reviews left, reset ratings
      await mongoose.model("Product").findByIdAndUpdate(doc.product, {
        ratingsAverage: 0,
        ratingsQuantity: 0,
      });
    }
  }
});

// Pre-save hook to update product ratings
reviewSchema.post("save", async function () {
  // const Review = this.constructor as typeof model;
  const Review = mongoose.model("Review");

  // Calculate average rating for the product
  const stats = await Review.aggregate([
    { $match: { product: this.product } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    const { avgRating, numReviews } = stats[0];

    // Update the product's ratings
    await mongoose.model("Product").findByIdAndUpdate(this.product, {
      ratingsAverage: parseFloat(avgRating.toFixed(1)),
      ratingsQuantity: numReviews,
    });
  }
});

export const Review = model<ReviewDocument>("Review", reviewSchema);
