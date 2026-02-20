import * as z from "zod";

export const ARTISAN_PROOF_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const ARTISAN_PROOF_ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const signupSchema = z
  .object({
    firstName: z
      .string()
      .min(2, "First name must be at least 2 characters.")
      .max(40, "First name must be at most 40 characters."),
    lastName: z
      .string()
      .min(2, "Last name must be at least 2 characters.")
      .max(40, "Last name must be at most 40 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password must be at most 64 characters."),
    confirmPassword: z.string(),
    artisanProof: z
      .custom<File | undefined>()
      .refine((file) => file instanceof File, "Please upload proof of artisan status.")
      .refine(
        (file) => !file || file.size <= ARTISAN_PROOF_MAX_SIZE_BYTES,
        "File size must be 5MB or less.",
      )
      .refine(
        (file) =>
          !file || ARTISAN_PROOF_ACCEPTED_TYPES.some((type) => type === file.type),
        "Only PDF, JPG, or PNG files are allowed.",
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(64, "Password must be at most 64 characters."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password must be at most 64 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type SignupFormValues = z.infer<typeof signupSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export type AuthView = "signup" | "login" | "forgot-password";
