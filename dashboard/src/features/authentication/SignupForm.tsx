import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignup } from "./useSignup";
import type { SignUpPayload } from "@/services/apiAuth";

export function SignupForm() {
  const [form, setForm] = useState<SignUpPayload & { agreeTerms: boolean }>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    passwordConfirm: "",
    agreeTerms: false,
  });

  const mutation = useSignup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agreeTerms) {
      mutation.reset();
      return;
    }
    mutation.mutate({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      password: form.password,
      passwordConfirm: form.passwordConfirm,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Enter first name"
              value={form.firstName}
              onChange={handleChange}
              required
              aria-required="true"
              className="bg-muted/50 rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Enter last name"
              value={form.lastName}
              onChange={handleChange}
              required
              aria-required="true"
              className="bg-muted/50 rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter email address"
            value={form.email}
            onChange={handleChange}
            required
            aria-required="true"
            className="bg-muted/50 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
              aria-required="true"
              className="bg-muted/50 rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="passwordConfirm">Confirm Password</Label>
            <Input
              id="passwordConfirm"
              name="passwordConfirm"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm password"
              value={form.passwordConfirm}
              onChange={handleChange}
              required
              aria-required="true"
              className="bg-muted/50 rounded-lg"
            />
          </div>
        </div>

        <div className="flex items-start gap-3">
          <input
            id="agreeTerms"
            name="agreeTerms"
            type="checkbox"
            checked={form.agreeTerms}
            onChange={handleChange}
            className="mt-1 h-4 w-4 rounded border-input accent-primary"
            aria-describedby="terms-desc"
          />
          <Label
            id="terms-desc"
            htmlFor="agreeTerms"
            className="text-sm font-normal cursor-pointer text-muted-foreground"
          >
            I agree to the Terms & Conditions
          </Label>
        </div>

        {mutation.isError && (
          <p className="text-sm text-destructive" role="alert">
            {mutation.error?.message}
          </p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending || !form.agreeTerms}
          className="w-full h-11 rounded-lg font-medium text-white bg-lime-500 hover:bg-lime-600 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          {mutation.isPending ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-primary underline underline-offset-2 hover:no-underline"
        >
          Login here
        </Link>
      </p>
    </>
  );
}
