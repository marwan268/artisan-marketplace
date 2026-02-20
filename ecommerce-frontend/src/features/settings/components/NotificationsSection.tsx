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
    toast.success("Notification preferences saved.");
    setIsEditing(false);
  };

  return (
    <EditableSection
      title={t("settings.notifications")}
      description="Frontend-only toggles for now."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="text-sm text-muted-foreground">
          <p>Order updates: {settings.orderUpdates ? "On" : "Off"}</p>
          <p>Reviews activity: {settings.reviewsActivity ? "On" : "Off"}</p>
          <p>Marketing emails: {settings.marketingEmails ? "On" : "Off"}</p>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">Order updates</p>
          <Switch
            checked={settings.orderUpdates}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, orderUpdates: checked }))
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">Reviews activity</p>
          <Switch
            checked={settings.reviewsActivity}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, reviewsActivity: checked }))
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">Marketing emails</p>
          <Switch
            checked={settings.marketingEmails}
            onCheckedChange={(checked) =>
              setSettings((prev) => ({ ...prev, marketingEmails: checked }))
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" onClick={save}>
            Save notifications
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
