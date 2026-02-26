import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

import AuthSplitCard from "@/components/auth/AuthSplitCard";
import { loginSchema, type LoginFormValues } from "@/components/auth/auth.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/features/accounts/api/use-login";

interface LoginCardProps {
  onGoToSignup: () => void;
  onGoToForgotPassword: () => void;
  onLoginSuccess: (message: string) => void;
  onError: (message: string) => void;
}

type LoginErrorPayload = {
  message?: string;
  code?: string;
  data?: {
    rejectionReason?: string | null;
  };
};

function LoginCard({
  onGoToSignup,
  onGoToForgotPassword,
  onLoginSuccess,
  onError,
}: LoginCardProps) {
  const loginMutation = useLogin();
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setRejectionReason(null);

    try {
      const response = await loginMutation.mutateAsync({
        email: data.email,
        password: data.password,
        portal: "dashboard",
      });

      form.reset();
      setRejectionReason(null);
      onLoginSuccess(response.message || "Logged in successfully.");
    } catch (error: unknown) {
      const payload =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: LoginErrorPayload } }).response?.data
          : undefined;

      const message = payload?.message || (error instanceof Error ? error.message : "Login failed.");

      const reason =
        payload?.code === "ARTISAN_VERIFICATION_REJECTED"
          ? payload.data?.rejectionReason?.trim() ||
            "No rejection note was provided by the admin."
          : null;

      setRejectionReason(reason);
      onError(message);
    }
  };

  return (
    <AuthSplitCard
      title="Welcome back"
      description="Login to access your artisan dashboard."
      imageAlt="Artisan workspace"
      imageUrl="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=80"
      footer={
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onGoToForgotPassword}
          >
            Forgot password?
          </button>
          <p>
            Need an artisan account?{" "}
            <button
              type="button"
              className="font-semibold text-primary underline underline-offset-4"
              onClick={onGoToSignup}
            >
              Sign up now
            </button>
          </p>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label htmlFor="login-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="login-password" className="text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pr-10"
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.formState.errors.password && (
            <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
          )}
        </div>

        {rejectionReason && (
          <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <p className="font-medium">Rejection reason</p>
            <p className="mt-1">{rejectionReason}</p>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onGoToSignup}>
            Create account
          </Button>
          <Button type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
            Login
          </Button>
        </div>
      </form>
    </AuthSplitCard>
  );
}

export default LoginCard;
