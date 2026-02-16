import { ForgotPasswordForm } from "@/features/authentication/ForgotPasswordForm";

export function ForgotPassword() {
  return (
    <div className="min-h-svh flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Forgot password
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
