import { z } from "zod";

export const createReviewSchema = z.object({
  product: z.string().min(1, "Product ID is required"),
  rating: z
    .number()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .max(1000, "Comment cannot exceed 1000 characters")
    .trim()
    .optional(),
  images: z.array(z.string().url("Invalid image URL")).optional(),
  order: z.string().optional(), // Optional order ID for verified purchase
});

export const updateReviewSchema = createReviewSchema.partial();

export const replyReviewSchema = z.object({
  comment: z
    .string()
    .min(1, "Reply comment is required")
    .max(500, "Reply cannot exceed 500 characters")
    .trim(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReplyReviewInput = z.infer<typeof replyReviewSchema>;
