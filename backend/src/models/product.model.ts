// models/product.model.ts
import { model, Schema, Document, Types } from "mongoose";
import type { CategoryDocument } from "./category.model.ts";
import type { UserDocument } from "./user.types.ts";
import type { ReviewDocument } from "./review.model.ts";

export interface ProductDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  description: string;
  price: number;
  quantity: number;
  images: string[];
  categories: Types.ObjectId[] | CategoryDocument[];
  seller: Types.ObjectId | UserDocument;
  reviews: Types.ObjectId[] | ReviewDocument[];
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  isActive: boolean;
  tags: string[];
  ratingsAverage: number;
  ratingsQuantity: number;
  createdAt: Date;
  updatedAt: Date;

  // Virtuals
  inStock: boolean;
}
const productSchema = new Schema<ProductDocument>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [3, "Product name must be at least 3 characters"],
      maxlength: [200, "Product name cannot exceed 200 characters"],
      index: "text",
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
      max: [1000000, "Price cannot exceed 1,000,000"],
    },
    quantity: {
      type: Number,
      required: [true, "Product quantity is required"],
      min: [0, "Quantity cannot be negative"],
      default: 0,
    },
    images: [
      {
        type: String,
        required: [true, "At least one product image is required"],
        validate: {
          validator: function (images: string[]) {
            return images.length > 0;
          },
          message: "At least one product image is required",
        },
      },
    ],
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: true,
      },
    ],
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Product must have a seller"],
      index: true,
    },
    weight: {
      type: Number,
      min: [0, "Weight cannot be negative"],
    },
    dimensions: {
      length: { type: Number, min: 0, default: 0 },
      width: { type: Number, min: 0, default: 0 },
      height: { type: Number, min: 0, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    ratingsAverage: {
      type: Number,
      default: 0,
      min: [0, "Rating must be at least 0"],
      max: [5, "Rating cannot exceed 5"],
      set: (val: number) => Math.round(val * 10) / 10,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: function (doc, ret: any) {
        delete ret.__v;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: function (doc, ret: any) {
        delete ret.__v;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

// Virtuals
productSchema.virtual("inStock").get(function () {
  return this.quantity > 0;
});

productSchema.virtual("productReviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "product",
  options: { sort: { createdAt: -1 } }, // Sort by newest first
});

// Indexes for better query performance
productSchema.index({ price: 1 });
productSchema.index({ quantity: 1 });
productSchema.index({ ratingsAverage: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ categories: 1 });
productSchema.index({ seller: 1, createdAt: -1 });

// Compound indexes
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ categories: 1, isActive: 1 });

// Text index for search
productSchema.index({
  name: "text",
  description: "text",
  tags: "text",
});

// Static method for searching products
productSchema.statics.searchProducts = async function (
  query: string,
  filters = {},
) {
  return this.find({
    $text: { $search: query },
    ...filters,
    isActive: true,
  })
    .populate("categories", "name slug")
    .populate("seller", "firstName lastName email")
    .sort({ score: { $meta: "textScore" } });
};

// Instance method to update quantity (for orders)
productSchema.methods.updateQuantity = async function (quantityChange: number) {
  this.quantity += quantityChange;

  if (this.quantity < 0) {
    throw new Error("Insufficient stock");
  }

  await this.save();
  return this;
};

export const Product = model<ProductDocument>("Product", productSchema);
