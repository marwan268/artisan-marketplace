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
});

// Extract TypeScript type from the schema
export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
