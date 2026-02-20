import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { useForgotPassword } from "@/features/accounts/api/use-forgot-password";
import { getApiErrorMessage } from "@/services/api/errors";
import AuthSplitCard from "@/components/auth/AuthSplitCard";

interface ForgotPasswordDialogProps {
  onGoToLogin: () => void;
}

function ForgotPasswordDialog({
  onGoToLogin,
}: ForgotPasswordDialogProps) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.resolvedLanguage || i18n.language || "en") === "ar";
  const forgotPasswordMutation = useForgotPassword();

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    try {
      const response = await forgotPasswordMutation.mutateAsync({
        email: data.email,
      });

      toast.success(response.message || "Password reset email sent.");
      onGoToLogin();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "errors.generic"));
    }
  };

  return (
    <AuthSplitCard
      title={t("auth.forgotPasswordTitle")}
      description={t("auth.forgotPasswordDescription")}
      imageAlt="Password recovery"
      imageUrl="https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=1200&q=80"
      footer={
        <div
          className={`flex items-center justify-between text-sm ${
            isRtl ? "flex-row-reverse" : ""
          }`}
        >
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onGoToLogin}
          >
            {t("auth.backToLogin")}
          </button>
        </div>
      }
    >
        <form
          id="forgot-password-dialog-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="forgot-password-email">{t("auth.email")}</FieldLabel>
                  <Input
                    {...field}
                    id="forgot-password-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="you@example.com"
                    autoComplete="email"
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
            onClick={onGoToLogin}
            disabled={forgotPasswordMutation.isPending}
          >
            {t("auth.backToLogin")}
          </Button>
          <Button
            type="submit"
            form="forgot-password-dialog-form"
            disabled={forgotPasswordMutation.isPending}
          >
            {forgotPasswordMutation.isPending
              ? t("auth.sending")
              : t("auth.sendResetToken")}
          </Button>
        </Field>
    </AuthSplitCard>
  );
}

export default ForgotPasswordDialog;
