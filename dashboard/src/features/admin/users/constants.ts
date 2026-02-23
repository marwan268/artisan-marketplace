import * as z from "zod";

export const USER_PAGE_SIZE = 10;

export const userRoleFilters = [
  { label: "All roles", value: "all" },
  { label: "Admin", value: "admin" },
  { label: "Artisan", value: "artisan" },
  { label: "User", value: "user" },
] as const;

export const userVerificationFilters = [
  { label: "All", value: "all" },
  { label: "Verified", value: "verified" },
  { label: "Unverified", value: "unverified" },
] as const;

export const userEditSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters.")
    .max(60, "First name cannot exceed 60 characters."),
  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters.")
    .max(60, "Last name cannot exceed 60 characters."),
  email: z.string().trim().email("Please provide a valid email address."),
  role: z.enum(["user", "artisan", "admin"]),
  isVerified: z.boolean(),
});

export type UserEditFormValues = z.infer<typeof userEditSchema>;
