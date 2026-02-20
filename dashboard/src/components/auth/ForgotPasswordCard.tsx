import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";

import AuthSplitCard from "@/components/auth/AuthSplitCard";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/components/auth/auth.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForgotPassword } from "@/features/accounts/api/use-forgot-password";

interface ForgotPasswordCardProps {
  onGoToLogin: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

function ForgotPasswordCard({ onGoToLogin, onSuccess, onError }: ForgotPasswordCardProps) {
  const forgotPasswordMutation = useForgotPassword();
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    try {
      const response = await forgotPasswordMutation.mutateAsync({ email: data.email });
      onSuccess(response.message || "If an account exists, a reset link has been sent.");
      form.reset();
      onGoToLogin();
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data
              ?.message || "Failed to send reset link."
          : "Failed to send reset link.";
      onError(message);
    }
  };

  return (
    <AuthSplitCard
      title="Forgot password"
      description="Enter your email and we will send you a password reset link."
      imageAlt="Artisan tools"
      imageUrl="https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          Remembered your password?{" "}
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
          <label htmlFor="forgot-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onGoToLogin}>
            Back
          </Button>
          <Button type="submit" disabled={forgotPasswordMutation.isPending}>
            {forgotPasswordMutation.isPending && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            Send reset link
          </Button>
        </div>
      </form>
    </AuthSplitCard>
  );
}

export default ForgotPasswordCard;
