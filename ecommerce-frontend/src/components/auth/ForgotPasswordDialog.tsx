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
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { useForgotPassword } from "@/features/accounts/api/use-forgot-password";
import { getApiErrorMessage } from "@/services/api/errors";

interface ForgotPasswordDialogProps {
  onGoToLogin: () => void;
  onGoToResetPassword: () => void;
}

function ForgotPasswordDialog({
  onGoToLogin,
  onGoToResetPassword,
}: ForgotPasswordDialogProps) {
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
      onGoToResetPassword();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to send reset email."));
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Forgot password</CardTitle>
        <CardDescription>
          Enter your email and we will send a reset link or code.
        </CardDescription>
      </CardHeader>
      <CardContent>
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
                  <FieldLabel htmlFor="forgot-password-email">Email</FieldLabel>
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
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <Field orientation="horizontal">
          <Button
            type="button"
            variant="outline"
            onClick={onGoToLogin}
            disabled={forgotPasswordMutation.isPending}
          >
            Back to Login
          </Button>
          <Button
            type="submit"
            form="forgot-password-dialog-form"
            disabled={forgotPasswordMutation.isPending}
          >
            {forgotPasswordMutation.isPending ? "Sending..." : "Send Reset Link"}
          </Button>
        </Field>
        <p className="text-center text-sm text-zinc-600">
          Already have a reset token?{" "}
          <button
            type="button"
            className="font-medium text-zinc-900 underline underline-offset-2"
            onClick={onGoToResetPassword}
          >
            Reset password
          </button>
        </p>
      </CardFooter>
    </Card>
  );
}

export default ForgotPasswordDialog;
