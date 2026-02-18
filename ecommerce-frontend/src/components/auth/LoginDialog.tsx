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
import { type LoginFormValues, loginSchema } from "@/components/auth/schemas";
import { type AuthResponse, login } from "@/services/auth/auth.api";

const TOKEN_STORAGE_KEY = "auth_token";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="text-destructive text-sm">{message}</p>;
}

type LoginDialogProps = {
  onAuthSuccess?: () => void;
};

export default function LoginDialog({ onAuthSuccess }: LoginDialogProps) {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (response: AuthResponse) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      onAuthSuccess?.();
      loginForm.reset();
      setIsLoginOpen(false);
    },
  });

  return (
    <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Log in</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log in</DialogTitle>
          <DialogDescription>
            Enter your email and password to continue.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={loginForm.handleSubmit((values: LoginFormValues) => loginMutation.mutate(values))}
        >
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input id="login-email" type="email" {...loginForm.register("email")} />
            <FieldError message={loginForm.formState.errors.email?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input id="login-password" type="password" {...loginForm.register("password")} />
            <FieldError message={loginForm.formState.errors.password?.message} />
          </div>

          {loginMutation.error ? (
            <p className="text-destructive text-sm">{loginMutation.error.message}</p>
          ) : null}

          <Button className="w-full" type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Logging in..." : "Log in"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
