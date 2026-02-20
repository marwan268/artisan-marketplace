import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z
      .string({ message: "First name is required" })
      .min(1, "First name is required")
      .max(50, "First name is too long"),

    lastName: z
      .string({ message: "Last name is required" })
      .min(1, "Last name is required")
      .max(50, "Last name is too long"),

    email: z
      .string({ message: "Email is required" })
      .email("Please provide a valid email address")
      .max(100, "Email is too long"),

    password: z
      .string({ message: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password is too long")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      ),

    passwordConfirm: z.string({ message: "Please confirm your password" }),
    role: z.enum(["artisan"]).optional(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  });

export const resendVerificationSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .email("Please provide a valid email address")
    .max(100, "Email is too long"),
});

// Login Schema
export const loginSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .email("Please provide a valid email address")
    .trim()
    .toLowerCase(),

  password: z
    .string({ message: "Password is required" })
    .min(1, "Password is required"),
  desiredRole: z.enum(["artisan"]).optional(),
  portal: z.enum(["dashboard", "store"]).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please provide a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  });

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    newPasswordConfirm: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: "New passwords do not match",
    path: ["newPasswordConfirm"],
  });

// Extract TypeScript type from the schema
export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
