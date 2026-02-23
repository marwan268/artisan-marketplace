import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGetNotifications } from "@/features/notifications/api/use-get-notifications";
import { useGetUnreadNotificationsCount } from "@/features/notifications/api/use-get-unread-notifications-count";
import { useMarkAllNotificationsAsRead } from "@/features/notifications/api/use-mark-all-notifications-as-read";
import { useMarkNotificationAsRead } from "@/features/notifications/api/use-mark-notification-as-read";
import type { Notification } from "@/services/api/notifications";

const getTargetPath = (notification: Notification): string => {
  if (notification.entityType === "order" && notification.entityId) {
    return `/orders/${notification.entityId}`;
  }
  if (notification.entityType === "product" && notification.entityId) {
    return `/products/${notification.entityId}`;
  }
  if (notification.entityType === "review") {
    return "/reviews";
  }
  return "/notifications";
};

const getRelativeTime = (dateValue?: string): string => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d`;
};

function NotificationsBell() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const { data: countResponse } = useGetUnreadNotificationsCount();
  const unreadCount = countResponse?.data?.unreadCount ?? 0;
  const { data: notificationsResponse, isPending } = useGetNotifications({
    page: 1,
    limit: 5,
  });
  const notifications = notificationsResponse?.data?.notifications ?? [];
  const markOneMutation = useMarkNotificationAsRead();
  const markAllMutation = useMarkAllNotificationsAsRead();

  const handleOpenNotification = async (notification: Notification) => {
    const id = notification.id ?? notification._id;
    if (!notification.isRead && id) {
      try {
        await markOneMutation.mutateAsync({ id });
      } catch {
        toast.error(t("notifications.markReadFailed"));
      }
    }
    navigate(getTargetPath(notification));
  };

  const handleMarkAll = async () => {
    try {
      await markAllMutation.mutateAsync();
      toast.success(t("notifications.markedAllRead"));
    } catch {
      toast.error(t("notifications.markAllReadFailed"));
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative rounded-full p-2.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label={t("nav.notifications")}
        >
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={isRtl ? "start" : "end"}
        className={`w-[340px] ${isRtl ? "text-right" : "text-left"}`}
      >
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>{t("nav.notifications")}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={handleMarkAll}
            disabled={markAllMutation.isPending || unreadCount === 0}
          >
            {t("notifications.markAllRead")}
          </Button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isPending ? (
          <div className="px-3 py-4 text-sm text-muted-foreground">
            {t("notifications.loading")}
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-3 py-4 text-sm text-muted-foreground">
            {t("notifications.empty")}
          </div>
        ) : (
          notifications.map((notification) => {
            const id = notification.id ?? notification._id ?? "";
            return (
              <DropdownMenuItem
                key={id}
                className={`cursor-pointer items-start py-3 ${!notification.isRead ? "bg-primary/5" : ""}`}
                onClick={() => handleOpenNotification(notification)}
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium leading-5">{notification.title}</p>
                  <p className="text-xs text-muted-foreground">{notification.message}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {getRelativeTime(notification.createdAt)}
                  </p>
                </div>
              </DropdownMenuItem>
            );
          })
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/notifications")}>
          {t("notifications.viewAll")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default NotificationsBell;
