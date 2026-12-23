import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(100),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(25),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required.").max(100),
  customerEmail: z.string().trim().email("Valid email address is required."),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number."),
  shippingAddress: z.string().trim().min(4, "Street address is required.").max(200),
  shippingCity: z.string().trim().min(2, "City is required.").max(80),
  notes: z.string().trim().max(300).optional(),
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty."),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  slug: z.string().trim().optional(),
  sku: z.string().trim().min(2, "SKU is required.").max(40),
  categoryId: z.string().min(1, "Category is required."),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000),
  details: z.string().trim().max(2000).optional(),
  price: z.coerce.number().int().min(1, "Price must be at least Rs. 1.").max(10_000_000),
  compareAtPrice: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().int().min(1).max(10_000_000).nullable()
  ),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative.").max(100_000),
  imageUrl: z.string().trim().min(1, "Product image URL or upload is required."),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const ORDER_STATUS_VALUES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
] as const;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(ORDER_STATUS_VALUES),
});
