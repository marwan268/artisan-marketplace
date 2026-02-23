import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Notification } from "../models/notification.model.ts";

export const getMyNotifications = async (
  req: Request<{}, {}, {}, { page?: string; limit?: string; unread?: string }>,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 15)));
    const unreadOnly = req.query.unread === "true";
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = { user: userId };
    if (unreadOnly) query.isRead = false;

    const [notifications, total] = await Promise.all([
      Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(query),
    ]);

    res.status(200).json({
      status: "success",
      results: notifications.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: { notifications },
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch notifications",
    });
  }
};

export const getUnreadNotificationsCount = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;
    const unreadCount = await Notification.countDocuments({
      user: userId,
      isRead: false,
    });

    res.status(200).json({
      status: "success",
      data: { unreadCount },
    });
  } catch (error) {
    console.error("Get unread notifications count error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch unread notifications count",
    });
  }
};

export const markNotificationAsRead = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid notification id",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: userId },
      { isRead: true },
      { new: true },
    );

    if (!notification) {
      return res.status(404).json({
        status: "failed",
        message: "Notification not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: { notification },
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to mark notification as read",
    });
  }
};

export const markAllNotificationsAsRead = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = (req as any).user?._id;
    const result = await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true },
    );

    res.status(200).json({
      status: "success",
      message: "All notifications marked as read",
      data: {
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to mark all notifications as read",
    });
  }
};
