import * as z from "zod";

const MAX_PROOF_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_PROOF_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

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
      .custom<File>((value) => value instanceof File, {
        message: "Please upload a proof file (PDF or image).",
      })
      .refine((file) => ACCEPTED_PROOF_TYPES.includes(file.type), {
        message: "Only PDF, JPG, PNG, GIF, or WEBP files are allowed.",
      })
      .refine((file) => file.size <= MAX_PROOF_FILE_SIZE, {
        message: "File size must be 10MB or less.",
      }),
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
