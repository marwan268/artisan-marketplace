import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import EditableSection from "@/features/settings/components/EditableSection";
import { useDeleteCurrentUser } from "@/features/users/api/use-delete-current-user";
import { getApiErrorMessage } from "@/services/api/errors";

function PrivacySection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const deleteCurrentUserMutation = useDeleteCurrentUser();

  const onDelete = async () => {
    const confirmed = window.confirm(
      t("settings.deleteConfirm"),
    );
    if (!confirmed) return;

    try {
      const response = await deleteCurrentUserMutation.mutateAsync();
      localStorage.removeItem("token");
      toast.success(response.message || t("settings.accountDeleted"));
      navigate("/");
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("settings.deleteAccountFailed")));
    }
  };

  return (
    <EditableSection
      title={t("settings.privacy")}
      description={t("settings.privacyDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <p className="text-sm text-muted-foreground">
          {t("settings.privacySummary")}
        </p>
      }
    >
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          disabled={deleteCurrentUserMutation.isPending}
        >
          {deleteCurrentUserMutation.isPending
            ? t("settings.deleting")
            : t("settings.deleteMyAccount")}
        </Button>
        <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
          {t("settings.done")}
        </Button>
      </div>
    </EditableSection>
  );
}

export default PrivacySection;
