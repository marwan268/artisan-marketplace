import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "./useLogin";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const mutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ email, password });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {/* Mobile: stacked. Tablet (md): email and password side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-muted/50 rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-muted/50 rounded-lg"
            />
          </div>
        </div>

        {mutation.isError && (
          <p className="text-sm text-destructive" role="alert">
            {mutation.error?.message}
          </p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full h-11 rounded-lg font-medium text-white bg-lime-500 hover:bg-lime-600 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors"
        >
          {mutation.isPending ? "Signing in…" : "Login to Dashboard"}
        </button>
      </form>

      <div className="mt-6 space-y-2">
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account yet?{" "}
          <Link
            to="/register"
            className="text-primary font-medium underline underline-offset-2 hover:no-underline"
          >
            Register Now
          </Link>
        </p>
        <p className="text-sm text-muted-foreground">
          Forgot password?{" "}
          <Link
            to="/forgot-password"
            className="text-primary underline underline-offset-2 hover:no-underline"
          >
            Reset it
          </Link>
        </p>
      </div>
    </>
  );
}
