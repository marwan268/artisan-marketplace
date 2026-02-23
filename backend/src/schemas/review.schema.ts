import { z } from "zod";

export const createReviewSchema = z.object({
  product: z.string().min(1, "Product ID is required"),
  rating: z.preprocess(
    (value) => Number(value),
    z
      .number()
      .min(1, "Rating must be at least 1")
      .max(5, "Rating cannot exceed 5")
      .refine((value) => Number.isInteger(value * 2), {
        message: "Rating must be in 0.5 increments",
      }),
  ),
  comment: z
    .string()
    .max(1000, "Comment cannot exceed 1000 characters")
    .trim()
    .optional()
    .or(z.literal("")),
  images: z
    .preprocess((value) => {
      if (value === undefined || value === null || value === "") return undefined;
      if (Array.isArray(value)) return value;
      if (typeof value === "string") return [value];
      return value;
    }, z.array(z.string().url("Invalid image URL")).max(5).optional())
    .optional(),
  order: z.string().optional(), // Optional order ID for verified purchase
});

export const updateReviewSchema = createReviewSchema.partial();
export const updateReviewPayloadSchema = z.object({
  rating: z
    .preprocess(
      (value) => (value === undefined || value === "" ? undefined : Number(value)),
      z
        .number()
        .min(1, "Rating must be at least 1")
        .max(5, "Rating cannot exceed 5")
        .refine((value) => Number.isInteger(value * 2), {
          message: "Rating must be in 0.5 increments",
        })
        .optional(),
    )
    .optional(),
  comment: z
    .string()
    .max(1000, "Comment cannot exceed 1000 characters")
    .trim()
    .optional()
    .or(z.literal("")),
  existingImages: z
    .preprocess((value) => {
      if (value === undefined || value === null || value === "") return [];
      if (Array.isArray(value)) return value;
      if (typeof value === "string") return [value];
      return value;
    }, z.array(z.string().url("Invalid image URL")).max(5))
    .optional(),
});

export const replyReviewSchema = z.object({
  comment: z
    .string()
    .min(1, "Reply comment is required")
    .max(500, "Reply cannot exceed 500 characters")
    .trim(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type UpdateReviewPayloadInput = z.infer<typeof updateReviewPayloadSchema>;
export type ReplyReviewInput = z.infer<typeof replyReviewSchema>;
