import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

import AuthSplitCard from "@/components/auth/AuthSplitCard";
import { signupSchema, type SignupFormValues } from "@/components/auth/auth.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignup } from "@/features/accounts/api/use-signup";

interface SignupCardProps {
  onGoToLogin: () => void;
  onSignupSuccess: (message: string) => void;
  onError: (message: string) => void;
}

function SignupCard({ onGoToLogin, onSignupSuccess, onError }: SignupCardProps) {
  const signupMutation = useSignup();
  const proofInputRef = useRef<HTMLInputElement | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      artisanProof: undefined as unknown as File,
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    try {
      const response = await signupMutation.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        passwordConfirm: data.confirmPassword,
        role: "artisan",
        artisanProof: data.artisanProof,
      });

      form.reset();
      if (proofInputRef.current) {
        proofInputRef.current.value = "";
      }
      onSignupSuccess(response.message || "Artisan account created successfully.");
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data
              ?.message || "Signup failed."
          : "Signup failed.";
      onError(message);
    }
  };

  return (
    <AuthSplitCard
      title="Create artisan account"
      description="Sign up to start managing your artisan shop from the dashboard."
      imageAlt="Handmade pottery"
      imageUrl="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onGoToLogin}
          >
            Login now
          </button>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="signup-first-name" className="text-sm font-medium">
              First name
            </label>
            <Input
              id="signup-first-name"
              placeholder="John"
              autoComplete="given-name"
              {...form.register("firstName")}
            />
            {form.formState.errors.firstName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.firstName.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="signup-last-name" className="text-sm font-medium">
              Last name
            </label>
            <Input
              id="signup-last-name"
              placeholder="Doe"
              autoComplete="family-name"
              {...form.register("lastName")}
            />
            {form.formState.errors.lastName && (
              <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="signup-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="signup-email"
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
          <label htmlFor="signup-password" className="text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a secure password"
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

        <div className="space-y-2">
          <label htmlFor="signup-confirm-password" className="text-sm font-medium">
            Confirm password
          </label>
          <div className="relative">
            <Input
              id="signup-confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat password"
              className="pr-10"
              {...form.register("confirmPassword")}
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
          {form.formState.errors.confirmPassword && (
            <p className="text-xs text-destructive">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="signup-artisan-proof" className="text-sm font-medium">
            Artisan proof file (PDF or image)
          </label>
          <Input
            id="signup-artisan-proof"
            type="file"
            accept=".pdf,image/jpeg,image/jpg,image/png,image/gif,image/webp"
            ref={proofInputRef}
            onChange={(event) => {
              const file = event.target.files?.[0];
              form.setValue("artisanProof", (file ?? (undefined as unknown as File)) as File, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
            }}
          />
          <p className="text-xs text-muted-foreground">
            Upload a document or image to verify your artisan activity (max 10MB).
          </p>
          {form.formState.errors.artisanProof && (
            <p className="text-xs text-destructive">
              {form.formState.errors.artisanProof.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset();
              if (proofInputRef.current) {
                proofInputRef.current.value = "";
              }
            }}
            disabled={signupMutation.isPending}
          >
            Reset
          </Button>
          <Button type="submit" disabled={signupMutation.isPending}>
            {signupMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}
            Create account
          </Button>
        </div>
      </form>
    </AuthSplitCard>
  );
}

export default SignupCard;
