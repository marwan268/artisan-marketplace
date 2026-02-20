import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";

import AuthSplitCard from "@/components/auth/AuthSplitCard";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResetPassword } from "@/features/accounts/api/use-reset-password";

interface ResetPasswordCardProps {
  token: string;
  onGoToLogin: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

function ResetPasswordCard({ token, onGoToLogin, onSuccess, onError }: ResetPasswordCardProps) {
  const resetPasswordMutation = useResetPassword();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    try {
      const response = await resetPasswordMutation.mutateAsync({
        token,
        payload: {
          password: data.password,
          passwordConfirm: data.confirmPassword,
        },
      });

      form.reset();
      onSuccess(response.message || "Password reset successful. Please login.");
      onGoToLogin();
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data
              ?.message || "Reset password failed."
          : "Reset password failed.";
      onError(message);
    }
  };

  return (
    <AuthSplitCard
      title="Set a new password"
      description="Create a new password for your artisan dashboard account."
      imageAlt="Secure account"
      imageUrl="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          Didn&apos;t request this?{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onGoToLogin}
          >
            Back to login
          </button>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label htmlFor="reset-password" className="text-sm font-medium">
            New password
          </label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter new password"
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="reset-confirm-password" className="text-sm font-medium">
            Confirm password
          </label>
          <Input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat new password"
            {...form.register("confirmPassword")}
          />
          {form.formState.errors.confirmPassword && (
            <p className="text-xs text-destructive">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onGoToLogin}>
            Back
          </Button>
          <Button type="submit" disabled={resetPasswordMutation.isPending}>
            {resetPasswordMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
            Update password
          </Button>
        </div>
      </form>
    </AuthSplitCard>
  );
}

export default ResetPasswordCard;
