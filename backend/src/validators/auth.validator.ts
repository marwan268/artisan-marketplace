import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z
      .string("your name is required")
      .min(1, "your name is required"),
    lastName: z
      .string("your name is required")
      .min(1, "your lastname is required"),
    email: z.email("please provide a valid email address"),
    password: z.string().min(8, "password must be at least 8 characters"),
    passwordConfirm: z.string().min(1, "please confirm your password"),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "password and passwordConfirm are not the same",
    path: ["passwordConfirm"],
  });

// profileImage: z.string().default("default.jpg"),
// role: z.enum(["user", "artisan", "admin"]).default("user"),

export type SignUpInput = z.infer<typeof signUpSchema>;
