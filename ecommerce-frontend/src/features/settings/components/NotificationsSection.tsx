import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import EditableSection from "@/features/settings/components/EditableSection";

const KEY = "settings.notifications";

function NotificationsSection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [settings, setSettings] = useState({
    orderUpdates: true,
    reviewsActivity: true,
    marketingEmails: false,
  });

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (!stored) return;

    try {
      setSettings(JSON.parse(stored));
    } catch {
      // Ignore invalid local storage.
    }
  }, []);

  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(settings));
    toast.success(t("settings.notificationsSaved"));
    setIsEditing(false);
  };

  return (
    <EditableSection
      title={t("settings.notifications")}
      description={t("settings.notificationsDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="text-sm text-muted-foreground">
          <p>
            {t("settings.orderUpdates")}:{" "}
            {settings.orderUpdates ? t("settings.on") : t("settings.off")}
          </p>
          <p>
            {t("settings.reviewsActivity")}:{" "}
            {settings.reviewsActivity ? t("settings.on") : t("settings.off")}
          </p>
          <p>
            {t("settings.marketingEmails")}:{" "}
            {settings.marketingEmails ? t("settings.on") : t("settings.off")}
          </p>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">{t("settings.orderUpdates")}</p>
          <Switch
            checked={settings.orderUpdates}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, orderUpdates: checked }))
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">{t("settings.reviewsActivity")}</p>
          <Switch
            checked={settings.reviewsActivity}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, reviewsActivity: checked }))
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">{t("settings.marketingEmails")}</p>
          <Switch
            checked={settings.marketingEmails}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, marketingEmails: checked }))
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" onClick={save}>
            {t("settings.saveNotifications")}
          </Button>
          <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
            {t("settings.done")}
          </Button>
        </div>
      </div>
    </EditableSection>
  );
}

export default NotificationsSection;
