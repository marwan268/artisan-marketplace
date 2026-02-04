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

// Extract TypeScript type from the schema
export type SignUpInput = z.infer<typeof signUpSchema>;

//v1: signupSchema
// export const signUpSchema = z
//   .object({
//     firstName: z
//       .string("your name is required")
//       .min(1, "your name is required"),
//     lastName: z
//       .string("your name is required")
//       .min(1, "your lastname is required"),
//     email: z.email("please provide a valid email address"),
//     password: z.string().min(8, "password must be at least 8 characters"),
//     passwordConfirm: z.string().min(1, "please confirm your password"),
//   })
//   .refine((data) => data.password === data.passwordConfirm, {
//     message: "password and passwordConfirm are not the same",
//     path: ["passwordConfirm"],
//   });
