import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import EditableSection from "@/features/settings/components/EditableSection";
import { useUpdatePassword } from "@/features/accounts/api/use-update-password";
import { getApiErrorMessage } from "@/services/api/errors";

function SecuritySection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const updatePasswordMutation = useUpdatePassword();
  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("settings.currentPasswordRequired")),
          newPassword: z.string().min(8, t("settings.newPasswordMin")),
          newPasswordConfirm: z.string().min(1, t("settings.confirmNewPasswordRequired")),
        })
        .refine((data) => data.newPassword === data.newPasswordConfirm, {
          path: ["newPasswordConfirm"],
          message: t("settings.passwordsDoNotMatch"),
        }),
    [t],
  );
  type FormValues = z.infer<typeof schema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      newPasswordConfirm: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const response = await updatePasswordMutation.mutateAsync(data);
      toast.success(response.message || t("settings.passwordUpdated"));
      form.reset();
      setIsEditing(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, t("settings.passwordUpdateFailed")));
    }
  };

  return (
    <EditableSection
      title={t("settings.security")}
      description={t("settings.securityDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <p className="text-sm text-muted-foreground">
          {t("settings.securitySummary")}
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="currentPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="settings-current-password">
                  {t("settings.currentPassword")}
                </FieldLabel>
                <Input
                  {...field}
                  id="settings-current-password"
                  type="password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="newPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-new-password">
                    {t("settings.newPassword")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="settings-new-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="newPasswordConfirm"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-new-password-confirm">
                    {t("settings.confirmNewPassword")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="settings-new-password-confirm"
                    type="password"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={updatePasswordMutation.isPending}>
              {updatePasswordMutation.isPending
                ? t("settings.updating")
                : t("settings.updatePassword")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
              {t("settings.done")}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </EditableSection>
  );
}

export default SecuritySection;
