import { z } from "zod";

export const shippingAddressSchema = z.object({
  firstName: z.string().min(1, "First name is required").trim(),
  lastName: z.string().min(1, "Last name is required").trim(),
  address: z.string().min(1, "Address is required").trim(),
  city: z.string().min(1, "City is required").trim(),
  postalCode: z.string().min(1, "Postal code is required").trim(),
  country: z.string().min(1, "Country is required").trim(),
  phone: z.string().min(1, "Phone number is required").trim(),
  email: z.string().email("Invalid email").optional(),
});

export const orderItemSchema = z.object({
  product: z.string().min(1, "Product ID is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  price: z.number().min(0, "Price cannot be negative"),
  name: z.string().min(1, "Product name is required"),
  image: z.string().url("Invalid image URL"),
});

export const createOrderSchema = z.object({
  orderItems: z
    .array(orderItemSchema)
    .min(1, "At least one order item is required"),
  shippingAddress: shippingAddressSchema,
  shippingPrice: z
    .number()
    .min(0, "Shipping price cannot be negative")
    .default(0),
  taxPrice: z.number().min(0, "Tax price cannot be negative").default(0),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["confirmed", "shipped", "delivered", "cancelled"]),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

export const markAsPaidSchema = z.object({
  paidAt: z.string().optional(), // ISO date string
});

export const updateOrderSchema = createOrderSchema.partial();
export const updateShippingAddressSchema = shippingAddressSchema;

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type MarkAsPaidInput = z.infer<typeof markAsPaidSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type UpdateShippingAddressInput = z.infer<typeof updateShippingAddressSchema>;
export type OrderItemInput = z.infer<typeof orderItemSchema>;
