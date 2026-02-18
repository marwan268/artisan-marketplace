import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginFormValues } from "@/components/auth/auth.schemas";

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
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    toast("Login form submitted", {
      description: (
        <pre className="mt-2 w-[320px] overflow-x-auto rounded-md bg-zinc-900 p-4 text-zinc-50">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
    });
    form.reset();
    onSuccess();
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Login to continue shopping.</CardDescription>
      </CardHeader>
      <CardContent>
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
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={onGoToSignup}>
            Back
          </Button>
          <Button type="submit" form="login-dialog-form">
            Login
          </Button>
        </Field>
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            className="font-medium text-zinc-900 underline underline-offset-2"
            onClick={onGoToForgotPassword}
          >
            Forgot password?
          </button>
          <button
            type="button"
            className="font-medium text-zinc-900 underline underline-offset-2"
            onClick={onGoToSignup}
          >
            Create account
          </button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default LoginDialog;
