import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetNotifications } from "@/features/notifications/api/use-get-notifications";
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

const formatDate = (value?: string): string => {
  if (!value) return "";
  return new Date(value).toLocaleString();
};

function Notifications() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const { data, isPending } = useGetNotifications({
    page: 1,
    limit: 50,
    unread: showUnreadOnly,
  });
  const markOneMutation = useMarkNotificationAsRead();
  const markAllMutation = useMarkAllNotificationsAsRead();
  const notifications = data?.data?.notifications ?? [];

  const handleOpen = async (notification: Notification) => {
    const id = notification.id ?? notification._id;
    if (!notification.isRead && id) {
      await markOneMutation.mutateAsync({ id });
    }
    navigate(getTargetPath(notification));
  };

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {t("nav.notifications")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("notifications.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={showUnreadOnly ? "outline" : "secondary"}
            onClick={() => setShowUnreadOnly(false)}
          >
            {t("notifications.filterAll")}
          </Button>
          <Button
            type="button"
            variant={showUnreadOnly ? "secondary" : "outline"}
            onClick={() => setShowUnreadOnly(true)}
          >
            {t("notifications.filterUnread")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
          >
            {t("notifications.markAllRead")}
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border/70">
        <CardHeader>
          <CardTitle>{t("notifications.listTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isPending ? (
            <p className="text-sm text-muted-foreground">{t("notifications.loading")}</p>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="rounded-full bg-muted p-3">
                <Bell className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">{t("notifications.empty")}</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const id = notification.id ?? notification._id ?? "";
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleOpen(notification)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition hover:bg-accent ${
                    notification.isRead
                      ? "border-border/70 bg-background"
                      : "border-primary/30 bg-primary/5"
                  } ${isRtl ? "text-right" : "text-left"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        {notification.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default Notifications;
