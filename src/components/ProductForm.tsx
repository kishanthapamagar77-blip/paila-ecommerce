"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ImagePlus, Loader2 } from "lucide-react";
import type { AdminFormState } from "@/actions/admin";

interface CategoryOption {
  id: string;
  name: string;
}

interface ProductInitialValues {
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  description: string;
  details: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
}

const initialState: AdminFormState = {};

export function ProductForm({
  categories,
  action,
  initialValues,
  submitLabel,
}: {
  categories: CategoryOption[];
  action: (prevState: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  initialValues?: ProductInitialValues;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl || "");
  const [previewUrl, setPreviewUrl] = useState(initialValues?.imageUrl || "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  return (
    <form action={formAction} className="space-y-6 max-w-4xl">
      {state.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Basic details
            </h2>

            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                Product name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                defaultValue={initialValues?.name}
                placeholder="e.g. Patan Ceramic Pour-Over"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              {state.fieldErrors?.name && (
                <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sku" className="block text-sm font-medium mb-1.5">
                  SKU
                </label>
                <input
                  id="sku"
                  name="sku"
                  type="text"
                  required
                  defaultValue={initialValues?.sku}
                  placeholder="PL-HMW-007"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 font-mono text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
                {state.fieldErrors?.sku && (
                  <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.sku[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="slug" className="block text-sm font-medium mb-1.5">
                  URL slug <span className="text-ink-muted font-normal">(auto if empty)</span>
                </label>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  defaultValue={initialValues?.slug}
                  placeholder="patan-ceramic-pour-over"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 font-mono text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-1.5">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                required
                defaultValue={initialValues?.description}
                placeholder="Describe materials, craft origin, and everyday use..."
                className="w-full rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              {state.fieldErrors?.description && (
                <p className="mt-1 text-xs text-rose-600">
                  {state.fieldErrors.description[0]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="details" className="block text-sm font-medium mb-1.5">
                Specifications{" "}
                <span className="text-ink-muted font-normal">(one bullet per line)</span>
              </label>
              <textarea
                id="details"
                name="details"
                rows={4}
                defaultValue={initialValues?.details}
                placeholder={"18L capacity\n14 oz waxed cotton canvas\nHand-finished in Lalitpur"}
                className="w-full rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Pricing &amp; inventory
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="price" className="block text-sm font-medium mb-1.5">
                  Price (NPR)
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min={1}
                  required
                  defaultValue={initialValues?.price}
                  placeholder="2400"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
                {state.fieldErrors?.price && (
                  <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.price[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="compareAtPrice" className="block text-sm font-medium mb-1.5">
                  Compare at <span className="text-ink-muted font-normal">(opt.)</span>
                </label>
                <input
                  id="compareAtPrice"
                  name="compareAtPrice"
                  type="number"
                  min={1}
                  defaultValue={initialValues?.compareAtPrice ?? ""}
                  placeholder="2900"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </div>

              <div>
                <label htmlFor="stock" className="block text-sm font-medium mb-1.5">
                  Stock quantity
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  required
                  defaultValue={initialValues?.stock ?? 10}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Organization
            </h2>

            <div>
              <label htmlFor="categoryId" className="block text-sm font-medium mb-1.5">
                Category
              </label>
              <select
                id="categoryId"
                name="categoryId"
                required
                defaultValue={initialValues?.categoryId || categories[0]?.id}
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={initialValues?.isActive ?? true}
                className="h-4 w-4 rounded accent-accent"
              />
              <span>Visible on storefront</span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={initialValues?.isFeatured ?? false}
                className="h-4 w-4 rounded accent-accent"
              />
              <span>Featured item</span>
            </label>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Product image
            </h2>

            <div className="aspect-square overflow-hidden rounded-xl border border-dashed border-border bg-surface-muted flex items-center justify-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-ink-muted p-4">
                  <ImagePlus className="mx-auto h-7 w-7 mb-2 opacity-60" />
                  <p className="text-xs">Upload an image or paste a URL below</p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="imageFile" className="block text-xs font-medium mb-1.5">
                Upload image (JPG, PNG, WebP &middot; max 4 MB)
              </label>
              <input
                id="imageFile"
                name="imageFile"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="block w-full text-xs text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-surface-muted file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-foreground hover:file:bg-border/70"
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className="block text-xs font-medium mb-1.5">
                Or image URL
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setPreviewUrl(e.target.value);
                }}
                placeholder="/images/product-mug.jpg"
                className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-mono focus:border-accent focus:outline-none"
              />
              {state.fieldErrors?.imageUrl && (
                <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.imageUrl[0]}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-7 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
        <Link
          href="/admin/products"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-medium text-foreground hover:border-foreground/30 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
