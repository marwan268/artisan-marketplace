import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { signupSchema, type SignupFormValues } from "@/components/auth/auth.schemas";
import { useSignup } from "@/features/accounts/api/use-signup";
import { getApiErrorMessage } from "@/services/api/errors";
import AuthSplitCard from "@/components/auth/AuthSplitCard";

interface SignupDialogProps {
  onGoToLogin: () => void;
  onSuccess: () => void;
}

function SignupDialog({ onGoToLogin, onSuccess }: SignupDialogProps) {
  const { t } = useTranslation();
  const signupMutation = useSignup();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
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
      });

      toast.success(response.message || "Account created successfully.");
      form.reset();
      onSuccess();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to create account."));
    }
  };

  return (
    <AuthSplitCard
      title={t("auth.createYourAccount")}
      description={t("auth.signupDescription")}
      imageAlt="Handmade pottery"
      imageUrl="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80"
      footer={
        <p className="text-sm text-muted-foreground">
          {t("auth.alreadyHaveAccount")}{" "}
          <button
            type="button"
            className="font-semibold text-primary underline underline-offset-4"
            onClick={onGoToLogin}
          >
            {t("auth.loginNow")}
          </button>
        </p>
      }
    >
        <form id="signup-dialog-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                name="firstName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="signup-first-name">{t("auth.firstName")}</FieldLabel>
                    <Input
                      {...field}
                      id="signup-first-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="John"
                      autoComplete="given-name"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="lastName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="signup-last-name">{t("auth.lastName")}</FieldLabel>
                    <Input
                      {...field}
                      id="signup-last-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="Doe"
                      autoComplete="family-name"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signup-email">{t("auth.email")}</FieldLabel>
                  <Input
                    {...field}
                    id="signup-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  <FieldDescription>
                    {t("auth.emailHelp")}
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signup-password">{t("auth.password")}</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="signup-password"
                      type="password"
                      aria-invalid={fieldState.invalid}
                      placeholder="Create a secure password"
                      autoComplete="new-password"
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{field.value.length}/64</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    {t("auth.passwordHelp")}
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signup-confirm-password">
                    {t("auth.confirmPassword")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="signup-confirm-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Repeat password"
                    autoComplete="new-password"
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
            onClick={() => form.reset()}
            disabled={signupMutation.isPending}
          >
            {t("auth.reset")}
          </Button>
          <Button
            type="submit"
            form="signup-dialog-form"
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending
              ? t("auth.creating")
              : t("auth.createAccountButton")}
          </Button>
        </Field>
    </AuthSplitCard>
  );
}

export default SignupDialog;
