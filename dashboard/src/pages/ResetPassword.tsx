import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResetPassword } from "@/features/authentication/useResetPassword";

export function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const mutation = useResetPassword(token ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    mutation.mutate({ password, passwordConfirm });
  };

  if (!token) {
    return (
      <div className="min-h-svh flex items-center justify-center p-6 bg-background">
        <div className="text-center">
          <p className="text-destructive">Invalid reset link. Request a new one.</p>
          <Link to="/forgot-password" className="mt-4 inline-block text-primary underline">
            Forgot password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Set new password
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Enter your new password below.
        </p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="bg-muted/50 rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="passwordConfirm">Confirm new password</Label>
            <Input
              id="passwordConfirm"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              required
              className="bg-muted/50 rounded-lg"
            />
          </div>
          {mutation.isError && (
            <p className="text-sm text-destructive" role="alert">
              {mutation.error?.message}
            </p>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full h-11 rounded-lg font-medium text-white bg-lime-500 hover:bg-lime-600 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? "Resetting…" : "Reset password"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link to="/login" className="text-primary underline underline-offset-2">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
