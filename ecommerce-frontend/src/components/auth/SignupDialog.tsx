import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type SignupFormValues, signupSchema } from "@/components/auth/schemas";
import { type AuthResponse, signup } from "@/services/auth/auth.api";

const TOKEN_STORAGE_KEY = "auth_token";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="text-destructive text-sm">{message}</p>;
}

type SignupDialogProps = {
  onAuthSuccess?: () => void;
};

export default function SignupDialog({ onAuthSuccess }: SignupDialogProps) {
  const [isSignupOpen, setIsSignupOpen] = useState(false);

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      passwordConfirm: "",
    },
  });

  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: (response: AuthResponse) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      onAuthSuccess?.();
      signupForm.reset();
      setIsSignupOpen(false);
    },
  });

  return (
    <Dialog open={isSignupOpen} onOpenChange={setIsSignupOpen}>
      <DialogTrigger asChild>
        <Button>Sign up</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create account</DialogTitle>
          <DialogDescription>
            Fill in your details to create a new account.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={signupForm.handleSubmit((values: SignupFormValues) => signupMutation.mutate(values))}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="signup-first-name">First name</Label>
              <Input id="signup-first-name" {...signupForm.register("firstName")} />
              <FieldError message={signupForm.formState.errors.firstName?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="signup-last-name">Last name</Label>
              <Input id="signup-last-name" {...signupForm.register("lastName")} />
              <FieldError message={signupForm.formState.errors.lastName?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email</Label>
            <Input id="signup-email" type="email" {...signupForm.register("email")} />
            <FieldError message={signupForm.formState.errors.email?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-password">Password</Label>
            <Input id="signup-password" type="password" {...signupForm.register("password")} />
            <FieldError message={signupForm.formState.errors.password?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-password-confirm">Confirm password</Label>
            <Input
              id="signup-password-confirm"
              type="password"
              {...signupForm.register("passwordConfirm")}
            />
            <FieldError message={signupForm.formState.errors.passwordConfirm?.message} />
          </div>

          {signupMutation.error ? (
            <p className="text-destructive text-sm">{signupMutation.error.message}</p>
          ) : null}

          <Button className="w-full" type="submit" disabled={signupMutation.isPending}>
            {signupMutation.isPending ? "Creating account..." : "Sign up"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
