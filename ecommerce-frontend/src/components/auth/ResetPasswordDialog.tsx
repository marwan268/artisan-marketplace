import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { useResetPassword } from "@/features/accounts/api/use-reset-password";
import { getApiErrorMessage } from "@/services/api/errors";
import AuthSplitCard from "@/components/auth/AuthSplitCard";

interface ResetPasswordDialogProps {
  onCancel: () => void;
  onRequestNewResetLink: () => void;
  onSuccess: () => void;
  token: string;
}

function ResetPasswordDialog({
  onCancel,
  onRequestNewResetLink,
  onSuccess,
  token,
}: ResetPasswordDialogProps) {
  const { t } = useTranslation();
  const resetPasswordMutation = useResetPassword();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (!token) {
      toast.error("Invalid reset link. Please request a new one.");
      return;
    }

    try {
      const response = await resetPasswordMutation.mutateAsync({
        token,
        payload: {
          password: data.password,
          passwordConfirm: data.confirmPassword,
        },
      });

      if (response.token) {
        localStorage.setItem("token", response.token);
      }

      toast.success(response.message || "Password updated successfully.");
      form.reset();
      onSuccess();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to reset password."));
    }
  };

  return (
    <AuthSplitCard
      title={t("auth.resetPasswordTitle")}
      description={t("auth.resetPasswordDescription")}
      imageAlt="Secure account access"
      imageUrl="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          {t("auth.noResetEmail")}{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onRequestNewResetLink}
          >
            {t("auth.requestNewResetLink")}
          </button>
        </p>
      }
    >
        <form
          id="reset-password-dialog-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reset-password-new">{t("auth.newPassword")}</FieldLabel>
                  <Input
                    {...field}
                    id="reset-password-new"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reset-password-confirm">
                    {t("auth.confirmNewPassword")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="reset-password-confirm"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
        <Field orientation="horizontal" className="mt-5">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={resetPasswordMutation.isPending}
          >
            {t("auth.back")}
          </Button>
          <Button
            type="submit"
            form="reset-password-dialog-form"
            disabled={resetPasswordMutation.isPending}
          >
            {resetPasswordMutation.isPending
              ? t("auth.updating")
              : t("auth.updatePassword")}
          </Button>
        </Field>
    </AuthSplitCard>
  );
}

export default ResetPasswordDialog;
