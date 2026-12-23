"use server";

import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { productSchema, updateOrderStatusSchema } from "@/lib/validators";
import { verifyAndReconcilePayment } from "@/lib/esewa-verify";

export interface AdminFormState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

async function saveUploadedImage(file: File): Promise<string> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    throw new Error("Only JPG, PNG, and WebP images are supported.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image file must be smaller than 4 MB.");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), buffer);

  return `/api/uploads/${filename}`;
}

function serializeDetailsInput(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const lines = raw
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  return lines.length > 0 ? JSON.stringify(lines) : null;
}

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  const cleaned = slugify(base) || `product-${Date.now()}`;
  let candidate = cleaned;
  let counter = 1;

  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    counter += 1;
    candidate = `${cleaned}-${counter}`;
  }
}

export async function createProductAction(
  _prevState: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  let imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const fileEntry = formData.get("imageFile");

  if (fileEntry instanceof File && fileEntry.size > 0) {
    try {
      imageUrl = await saveUploadedImage(fileEntry);
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Failed to upload image.",
      };
    }
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    sku: formData.get("sku"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    details: formData.get("details") || undefined,
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    stock: formData.get("stock"),
    imageUrl,
    isFeatured: formData.get("isFeatured") === "on",
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Please fix the validation errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existingSku = await prisma.product.findUnique({
    where: { sku: parsed.data.sku },
  });
  if (existingSku) {
    return { error: `SKU "${parsed.data.sku}" is already used by another product.` };
  }

  const slug = await ensureUniqueSlug(parsed.data.slug || parsed.data.name);

  await prisma.product.create({
    data: {
      name: parsed.data.name,
      slug,
      sku: parsed.data.sku,
      categoryId: parsed.data.categoryId,
      description: parsed.data.description,
      details: serializeDetailsInput(parsed.data.details),
      price: parsed.data.price,
      compareAtPrice: parsed.data.compareAtPrice,
      stock: parsed.data.stock,
      imageUrl: parsed.data.imageUrl,
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=created");
}

export async function updateProductAction(
  productId: string,
  _prevState: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return { error: "Product not found." };
  }

  let imageUrl = String(formData.get("imageUrl") ?? "").trim() || existing.imageUrl;
  const fileEntry = formData.get("imageFile");

  if (fileEntry instanceof File && fileEntry.size > 0) {
    try {
      imageUrl = await saveUploadedImage(fileEntry);
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Failed to upload image.",
      };
    }
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    sku: formData.get("sku"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    details: formData.get("details") || undefined,
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    stock: formData.get("stock"),
    imageUrl,
    isFeatured: formData.get("isFeatured") === "on",
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Please fix the validation errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const skuConflict = await prisma.product.findFirst({
    where: {
      sku: parsed.data.sku,
      id: { not: productId },
    },
  });
  if (skuConflict) {
    return { error: `SKU "${parsed.data.sku}" is already used by another product.` };
  }

  const slug = await ensureUniqueSlug(parsed.data.slug || parsed.data.name, productId);

  await prisma.product.update({
    where: { id: productId },
    data: {
      name: parsed.data.name,
      slug,
      sku: parsed.data.sku,
      categoryId: parsed.data.categoryId,
      description: parsed.data.description,
      details: serializeDetailsInput(parsed.data.details),
      price: parsed.data.price,
      compareAtPrice: parsed.data.compareAtPrice,
      stock: parsed.data.stock,
      imageUrl: parsed.data.imageUrl,
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/");
  revalidatePath(`/products/${existing.slug}`);
  revalidatePath(`/products/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=updated");
}

export async function deleteProductAction(productId: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return { ok: false, error: "Product not found." };
  }

  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function toggleProductFlagAction(
  productId: string,
  field: "isActive" | "isFeatured",
  nextValue: boolean
): Promise<void> {
  await requireAdmin();

  await prisma.product.update({
    where: { id: productId },
    data: { [field]: nextValue },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function createCategoryAction(
  _prevState: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (name.length < 2) {
    return { error: "Category name must be at least 2 characters." };
  }

  const slug = slugify(name);
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    return { error: "That category already exists." };
  }

  await prisma.category.create({
    data: {
      name,
      slug,
      description: description || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
  return { success: `Category "${name}" added.` };
}

export async function updateOrderStatusAction(
  orderId: string,
  status: string
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse({ orderId, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid order status." };
  }

  await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}

export async function verifyOrderPaymentAction(orderId: string): Promise<{
  ok: boolean;
  status?: string;
  message: string;
}> {
  await requireAdmin();

  const latestPayment = await prisma.payment.findFirst({
    where: { orderId },
    orderBy: { createdAt: "desc" },
  });

  if (!latestPayment) {
    return { ok: false, message: "No payment record found for this order." };
  }

  const result = await verifyAndReconcilePayment({
    transactionUuid: latestPayment.transactionUuid,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/payments");
  revalidatePath(`/orders/${orderId}`);

  return {
    ok: true,
    status: result.paymentStatus,
    message: result.message,
  };
}
