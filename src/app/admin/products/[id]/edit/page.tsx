import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseProductDetails } from "@/lib/format";
import { updateProductAction } from "@/actions/admin";
import { ProductForm } from "@/components/ProductForm";

async function EditProductLoader({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  await connection();
  const { id } = await paramsPromise;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const boundAction = updateProductAction.bind(null, product.id);
  const detailsText = parseProductDetails(product.details).join("\n");

  return (
    <ProductForm
      categories={categories}
      action={boundAction}
      submitLabel="Save changes"
      initialValues={{
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        categoryId: product.categoryId,
        description: product.description,
        details: detailsText,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock: product.stock,
        imageUrl: product.imageUrl,
        isFeatured: product.isFeatured,
        isActive: product.isActive,
      }}
    />
  );
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-foreground mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to products
        </Link>
        <h1 className="font-serif text-3xl font-medium tracking-tight">Edit product</h1>
      </div>
      <Suspense fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}>
        <EditProductLoader paramsPromise={params} />
      </Suspense>
    </div>
  );
}
