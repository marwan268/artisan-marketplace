import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginFormValues } from "@/components/auth/auth.schemas";
import { useLogin } from "@/features/accounts/api/use-login";
import { getApiErrorMessage } from "@/services/api/errors";
import AuthSplitCard from "@/components/auth/AuthSplitCard";

interface LoginDialogProps {
  onGoToSignup: () => void;
  onGoToForgotPassword: () => void;
  onSuccess: () => void;
}

function LoginDialog({
  onGoToSignup,
  onGoToForgotPassword,
  onSuccess,
}: LoginDialogProps) {
  const loginMutation = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({
        email: data.email,
        password: data.password,
      });

      toast.success(response.message || "Login successful.");
      form.reset();
      onSuccess();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Login failed."));
    }
  };

  return (
    <AuthSplitCard
      title="Welcome back"
      description="Sign in to continue shopping your artisan picks."
      imageAlt="Artisan workspace"
      imageUrl="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=80"
      footer={
        <>
          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              className="font-semibold text-primary underline underline-offset-4"
              onClick={onGoToForgotPassword}
            >
              Forgot your password?
            </button>
            <button
              type="button"
              className="font-semibold text-primary underline underline-offset-4"
              onClick={onGoToSignup}
            >
              Create account
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            By signing in, you can track orders, save favorites, and review products.
          </p>
        </>
      }
    >
        <form id="login-dialog-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="login-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="you@example.com"
                    autoComplete="email"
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
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="login-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your password"
                    autoComplete="current-password"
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
            onClick={onGoToSignup}
            disabled={loginMutation.isPending}
          >
            Sign Up
          </Button>
          <Button
            type="submit"
            form="login-dialog-form"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Logging in..." : "Login"}
          </Button>
        </Field>
    </AuthSplitCard>
  );
}

export default LoginDialog;
