import { Notification, type NotificationType } from "../models/notification.model.ts";

interface CreateNotificationInput {
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: "order" | "review" | "product" | "user";
  entityId?: string;
}

export const createNotification = async (payload: CreateNotificationInput) => {
  try {
    await Notification.create(payload);
  } catch (error) {
    console.error("Create notification error:", error);
  }
};
