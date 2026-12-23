import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { createProductAction } from "@/actions/admin";
import { ProductForm } from "@/components/ProductForm";

async function NewProductLoader() {
  await connection();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <ProductForm
      categories={categories}
      action={createProductAction}
      submitLabel="Create product"
    />
  );
}

export default function NewProductPage() {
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
        <h1 className="font-serif text-3xl font-medium tracking-tight">Add new product</h1>
      </div>
      <Suspense fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}>
        <NewProductLoader />
      </Suspense>
    </div>
  );
}
