import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
      title="Reset password"
      description="Create a new secure password for your account."
      imageAlt="Secure account access"
      imageUrl="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          Didn&apos;t receive the email?{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onRequestNewResetLink}
          >
            Request a new reset link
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
                  <FieldLabel htmlFor="reset-password-new">New Password</FieldLabel>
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
                    Confirm Password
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
            Back
          </Button>
          <Button
            type="submit"
            form="reset-password-dialog-form"
            disabled={resetPasswordMutation.isPending}
          >
            {resetPasswordMutation.isPending ? "Updating..." : "Update Password"}
          </Button>
        </Field>
    </AuthSplitCard>
  );
}

export default ResetPasswordDialog;
