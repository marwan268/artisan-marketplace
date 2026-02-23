import { model, Schema, type Document, Types } from "mongoose";
import type { UserDocument } from "./user.types.ts";

export type NotificationType =
  | "order_status"
  | "review_reply"
  | "system";

export interface NotificationDocument extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId | UserDocument;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: "order" | "review" | "product" | "user";
  entityId?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<NotificationDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["order_status", "review_reply", "system"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    entityType: {
      type: String,
      enum: ["order", "review", "product", "user"],
    },
    entityId: {
      type: String,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: function (_doc, ret: Record<string, any>) {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: function (_doc, ret: Record<string, any>) {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

export const Notification = model<NotificationDocument>(
  "Notification",
  notificationSchema,
);
