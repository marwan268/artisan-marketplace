import apiClient from "@/services/api/client";

export type NotificationType = "order_status" | "review_reply" | "system";

export interface Notification {
  id?: string;
  _id?: string;
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: "order" | "review" | "product" | "user";
  entityId?: string;
  isRead: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationsResponse {
  status: string;
  results?: number;
  total?: number;
  page?: number;
  pages?: number;
  data: {
    notifications: Notification[];
  };
}

export interface UnreadCountResponse {
  status: string;
  data: {
    unreadCount: number;
  };
}

export const getNotifications = async (params?: {
  page?: number;
  limit?: number;
  unread?: boolean;
}): Promise<NotificationsResponse> => {
  const response = await apiClient.get("/notifications", { params });
  return response.data;
};

export const getUnreadNotificationsCount = async (): Promise<UnreadCountResponse> => {
  const response = await apiClient.get("/notifications/unread-count");
  return response.data;
};

export const markNotificationAsRead = async (
  id: string,
): Promise<{ status: string; data: { notification: Notification } }> => {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsAsRead = async (): Promise<{
  status: string;
  message: string;
  data: { modifiedCount: number };
}> => {
  const response = await apiClient.patch("/notifications/read-all");
  return response.data;
};
