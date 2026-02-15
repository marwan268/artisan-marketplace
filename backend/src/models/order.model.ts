// models/order.model.ts
import { model, Schema, Document, Types } from "mongoose";
import type { ProductDocument } from "./product.model.ts";
import type { UserDocument } from "./user.types.ts";

export interface OrderItem {
  product: Types.ObjectId | ProductDocument;
  quantity: number;
  price: number; // Price at time of purchase
  name: string; // Product name at time of purchase
  image: string; // Product image at time of purchase
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email?: string;
}

export interface OrderDocument extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId | UserDocument;
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  itemsPrice: number; // Sum of all items (price * quantity)
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number; // itemsPrice + shippingPrice + taxPrice
  isPaid: boolean; // For Cash on Delivery, marked as paid after delivery
  paidAt?: Date; // When cash was received
  isDelivered: boolean;
  deliveredAt?: Date;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  seller: Types.ObjectId | UserDocument; // Main seller
  notes?: string; // Additional notes for delivery
  createdAt: Date;
  updatedAt: Date;

  // Virtuals
  orderNumber: string;
}

const orderSchema = new Schema<OrderDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Order must belong to a user"],
      index: true,
    },
    orderItems: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: [true, "Order item must have a product"],
        },
        quantity: {
          type: Number,
          required: [true, "Please provide quantity"],
          min: [1, "Quantity must be at least 1"],
          default: 1,
        },
        price: {
          type: Number,
          required: [true, "Please provide price"],
          min: [0, "Price cannot be negative"],
        },
        name: {
          type: String,
          required: [true, "Please provide product name"],
        },
        image: {
          type: String,
          required: [true, "Please provide product image"],
        },
      },
    ],
    shippingAddress: {
      firstName: {
        type: String,
        required: [true, "Please provide first name"],
        trim: true,
      },
      lastName: {
        type: String,
        required: [true, "Please provide last name"],
        trim: true,
      },
      address: {
        type: String,
        required: [true, "Please provide address"],
        trim: true,
      },
      city: {
        type: String,
        required: [true, "Please provide city"],
        trim: true,
      },
      postalCode: {
        type: String,
        required: [true, "Please provide postal code"],
        trim: true,
      },
      country: {
        type: String,
        required: [true, "Please provide country"],
        trim: true,
      },
      phone: {
        type: String,
        required: [true, "Please provide phone number"],
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },
    },
    itemsPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, "Items price cannot be negative"],
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, "Shipping price cannot be negative"],
    },
    taxPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, "Tax price cannot be negative"],
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, "Total price cannot be negative"],
    },
    isPaid: {
      type: Boolean,
      required: true,
      default: false, // Starts as false for COD
    },
    paidAt: {
      type: Date,
    },
    isDelivered: {
      type: Boolean,
      required: true,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Order must have a seller"],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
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

// Virtual for order number
orderSchema.virtual("orderNumber").get(function () {
  const date = new Date(this.createdAt);
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const id = this._id.toString().slice(-6).toUpperCase();
  return `ORD-${year}${month}${day}-${id}`;
});

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ seller: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "orderItems.product": 1 });

// Pre-save hook to calculate prices
orderSchema.pre("save", async function (next) {
  // Calculate items price from order items
  if (this.orderItems && this.orderItems.length > 0) {
    this.itemsPrice = this.orderItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );
  }

  // Calculate total price
  this.totalPrice = this.itemsPrice + this.shippingPrice + this.taxPrice;
  // next();
});

export const Order = model<OrderDocument>("Order", orderSchema);
