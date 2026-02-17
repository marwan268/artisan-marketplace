import { z } from "zod";

// Product validation schema
export const createProductSchema = z.object({
  name: z
    .string()
    .min(3, "Product name must be at least 3 characters")
    .max(200, "Product name cannot exceed 200 characters")
    .trim(),

  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description cannot exceed 2000 characters")
    .trim(),

  price: z
    .number()
    .min(0, "Price cannot be negative")
    .max(1000000, "Price cannot exceed 1,000,000"),

  quantity: z
    .number()
    .min(0, "Quantity cannot be negative")
    .int("Quantity must be an integer"),

  images: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "At least one image is required")
    .max(10, "Maximum 10 images allowed"),

  categories: z.array(z.string()).min(1, "At least one category is required"),

  weight: z.number().min(0, "Weight cannot be negative").optional(),

  dimensions: z
    .object({
      length: z
        .number()
        .min(0, "Length cannot be negative")
        .default(0)
        .optional(),
      width: z
        .number()
        .min(0, "Width cannot be negative")
        .default(0)
        .optional(),
      height: z
        .number()
        .min(0, "Height cannot be negative")
        .default(0)
        .optional(),
    })
    .optional()
    .default({}),

  tags: z.array(z.string().max(50, "Tag is too long")).optional(),

  isActive: z.boolean().optional().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
