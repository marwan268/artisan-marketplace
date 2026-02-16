import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForgotPassword } from "./useForgotPassword";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const mutation = useForgotPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ email });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-muted/50 rounded-lg"
          />
        </div>
        {mutation.isError && (
          <p className="text-sm text-destructive" role="alert">
            {mutation.error?.message}
          </p>
        )}
        {mutation.isSuccess && (
          <p className="text-sm text-green-600" role="status">
            {mutation.data?.message ?? "If an account exists, a reset link has been sent."}
          </p>
        )}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full h-11 rounded-lg font-medium text-white bg-lime-500 hover:bg-lime-600 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors"
        >
          {mutation.isPending ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link to="/login" className="text-primary underline underline-offset-2 hover:no-underline">
          Back to login
        </Link>
      </p>
    </>
  );
}
