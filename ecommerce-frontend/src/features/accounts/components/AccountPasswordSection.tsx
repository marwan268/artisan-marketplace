import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import EditableSection from "@/features/settings/components/EditableSection";
import type { PasswordFormValues } from "@/features/accounts/hooks/use-account-page";

interface AccountPasswordSectionProps {
  isVerified: boolean;
  isEditing: boolean;
  onToggleEdit: () => void;
  passwordForm: UseFormReturn<PasswordFormValues>;
  onSubmitPassword: (values: PasswordFormValues) => Promise<void>;
  isUpdating: boolean;
}

function AccountPasswordSection({
  isVerified,
  isEditing,
  onToggleEdit,
  passwordForm,
  onSubmitPassword,
  isUpdating,
}: AccountPasswordSectionProps) {
  const { t } = useTranslation();

  return (
    <EditableSection
      title={t("account.updatePasswordTitle")}
      description={isVerified ? undefined : t("account.verificationLockedHint")}
      isEditing={isEditing}
      onToggleEdit={onToggleEdit}
      summary={<p className="text-sm text-zinc-600">{t("account.passwordSummary")}</p>}
    >
      <form onSubmit={passwordForm.handleSubmit(onSubmitPassword)}>
        <FieldGroup>
          <Controller
            name="currentPassword"
            control={passwordForm.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="account-current-password">
                  {t("account.currentPassword")}
                </FieldLabel>
                <Input
                  {...field}
                  id="account-current-password"
                  type="password"
                  placeholder={t("account.enterCurrentPassword")}
                  aria-invalid={fieldState.invalid}
                  disabled={!isEditing || !isVerified}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="newPassword"
              control={passwordForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account-new-password">{t("account.newPassword")}</FieldLabel>
                  <Input
                    {...field}
                    id="account-new-password"
                    type="password"
                    placeholder={t("account.newPassword")}
                    aria-invalid={fieldState.invalid}
                    disabled={!isEditing || !isVerified}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="newPasswordConfirm"
              control={passwordForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account-confirm-password">
                    {t("account.confirmNewPassword")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="account-confirm-password"
                    type="password"
                    placeholder={t("account.confirmNewPassword")}
                    aria-invalid={fieldState.invalid}
                    disabled={!isEditing || !isVerified}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="flex justify-start">
            <Button type="submit" disabled={isUpdating || !isVerified} className="min-w-36">
              {isUpdating ? t("account.updating") : t("account.updatePassword")}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </EditableSection>
  );
}

export default AccountPasswordSection;
