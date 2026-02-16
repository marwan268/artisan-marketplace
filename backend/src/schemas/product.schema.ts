import { z } from "zod";

// Base product schema (without images for creation with files)
export const baseProductSchema = {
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
    .or(
      z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/)
        .transform(Number),
    )
    .refine((val) => val >= 0 && val <= 1000000, {
      message: "Price cannot be negative or exceed 1,000,000",
    }),

  quantity: z
    .number()
    .or(z.string().regex(/^\d+$/).transform(Number))
    .refine((val) => val >= 0 && Number.isInteger(val), {
      message: "Quantity must be a non-negative integer",
    }),

  categories: z
    .string()
    .or(z.array(z.string()))
    .transform((val) => (Array.isArray(val) ? val : [val])),

  weight: z
    .number()
    .or(
      z
        .string()
        .regex(/^\d+(\.\d+)?$/)
        .transform(Number),
    )
    .optional(),

  dimensions: z
    .object({
      length: z.number().min(0).default(0).optional(),
      width: z.number().min(0).default(0).optional(),
      height: z.number().min(0).default(0).optional(),
    })
    .optional(),

  tags: z
    .string()
    .or(z.array(z.string()))
    .transform((val) => (Array.isArray(val) ? val : val ? [val] : []))
    .optional(),

  isActive: z
    .enum(["true", "false"])
    .or(z.boolean())
    .transform((val) => val === true || val === "true")
    .optional()
    .default(true),
};

// Schema for creation (with files)
export const createProductSchema = z.object({
  ...baseProductSchema,
  // Images will be handled by multer, not in the body
});

// Schema for update (with files)
export const updateProductSchema = z
  .object({
    ...baseProductSchema,
    existingImages: z
      .string()
      .or(z.array(z.string()))
      .transform((val) => (Array.isArray(val) ? val : val ? [val] : []))
      .optional(),
  })
  .partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

// For JSON API requests (without file uploads)
export const createProductJsonSchema = z.object({
  name: baseProductSchema.name,
  description: baseProductSchema.description,
  price: baseProductSchema.price,
  quantity: baseProductSchema.quantity,
  images: z
    .array(z.string().url())
    .min(1, "At least one image is required")
    .max(10),
  categories: baseProductSchema.categories,
  weight: baseProductSchema.weight,
  dimensions: baseProductSchema.dimensions,
  tags: baseProductSchema.tags,
  isActive: baseProductSchema.isActive,
});

export type CreateProductJsonInput = z.infer<typeof createProductJsonSchema>;
