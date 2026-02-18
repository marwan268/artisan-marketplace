import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { useResetPassword } from "@/features/accounts/api/use-reset-password";
import { getApiErrorMessage } from "@/services/api/errors";

interface ResetPasswordDialogProps {
  onGoToForgotPassword: () => void;
  onSuccess: () => void;
}

function ResetPasswordDialog({
  onGoToForgotPassword,
  onSuccess,
}: ResetPasswordDialogProps) {
  const resetPasswordMutation = useResetPassword();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      resetToken: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    try {
      const response = await resetPasswordMutation.mutateAsync({
        token: data.resetToken,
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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>
          Enter your reset token and set a new password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="reset-password-dialog-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="resetToken"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reset-password-token">Reset Token</FieldLabel>
                  <Input
                    {...field}
                    id="reset-password-token"
                    aria-invalid={fieldState.invalid}
                    placeholder="Paste reset token"
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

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
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <Field orientation="horizontal">
          <Button
            type="button"
            variant="outline"
            onClick={onGoToForgotPassword}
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
      </CardFooter>
    </Card>
  );
}

export default ResetPasswordDialog;
