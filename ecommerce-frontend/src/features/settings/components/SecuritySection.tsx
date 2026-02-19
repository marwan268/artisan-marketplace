import { useState } from "react";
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

const schema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    newPasswordConfirm: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    path: ["newPasswordConfirm"],
    message: "Passwords do not match.",
  });

type FormValues = z.infer<typeof schema>;

function SecuritySection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const updatePasswordMutation = useUpdatePassword();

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
      toast.success(response.message || "Password updated successfully.");
      form.reset();
      setIsEditing(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update password."));
    }
  };

  return (
    <EditableSection
      title={t("settings.security")}
      description="Update your password."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={<p className="text-sm text-muted-foreground">Password and login security settings.</p>}
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="currentPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="settings-current-password">Current password</FieldLabel>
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
                  <FieldLabel htmlFor="settings-new-password">New password</FieldLabel>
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
                    Confirm new password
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
              {updatePasswordMutation.isPending ? "Updating..." : "Update password"}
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
