import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import type { User } from "@/services/api/users";
import { getApiErrorMessage } from "@/services/api/errors";
import { Button } from "@/components/ui/button";
import EditableSection from "@/features/settings/components/EditableSection";
import { useResendVerification } from "@/features/accounts/api/use-resend-verification";

interface VerificationSectionProps {
  user: User;
}

function VerificationSection({ user }: VerificationSectionProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const resendVerificationMutation = useResendVerification();

  const onResendVerification = async () => {
    try {
      const response = await resendVerificationMutation.mutateAsync({
        email: user.email,
      });
      toast.success(response.message || "Verification email sent.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to resend verification email."));
    }
  };

  return (
    <EditableSection
      title={t("settings.accountVerification")}
      description="Manage your email verification status."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <p className="text-sm text-muted-foreground">
          Status:{" "}
          <span className="font-medium text-foreground">
            {user.isVerified ? "Verified" : "Not verified"}
          </span>
        </p>
      }
    >
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onResendVerification}
          disabled={resendVerificationMutation.isPending || user.isVerified}
        >
          {resendVerificationMutation.isPending
            ? "Sending..."
            : user.isVerified
              ? "Already verified"
              : "Resend verification email"}
        </Button>
        <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
          {t("settings.done")}
        </Button>
      </div>
    </EditableSection>
  );
}

export default VerificationSection;
