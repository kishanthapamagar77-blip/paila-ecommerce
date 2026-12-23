"use client";

import { useState, useTransition } from "react";
import { Loader2, Star, Trash2 } from "lucide-react";
import { deleteProductAction, toggleProductFlagAction } from "@/actions/admin";

export function ProductRowControls({
  productId,
  productName,
  isActive,
  isFeatured,
}: {
  productId: string;
  productName: string;
  isActive: boolean;
  isFeatured: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const toggleActive = () => {
    startTransition(async () => {
      await toggleProductFlagAction(productId, "isActive", !isActive);
    });
  };

  const toggleFeatured = () => {
    startTransition(async () => {
      await toggleProductFlagAction(productId, "isFeatured", !isFeatured);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteProductAction(productId);
      setConfirmingDelete(false);
    });
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleFeatured}
        disabled={isPending}
        title={isFeatured ? "Unmark featured" : "Mark featured"}
        className={`rounded-lg p-1.5 border transition-colors ${
          isFeatured
            ? "border-amber-200 bg-amber-50 text-amber-600"
            : "border-border bg-surface text-ink-muted hover:text-foreground"
        }`}
      >
        <Star className={`h-3.5 w-3.5 ${isFeatured ? "fill-amber-500" : ""}`} />
      </button>

      <button
        type="button"
        onClick={toggleActive}
        disabled={isPending}
        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
          isActive
            ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            : "border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200"
        }`}
      >
        {isActive ? "Active" : "Hidden"}
      </button>

      {confirmingDelete ? (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
          >
            {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="rounded-lg border border-border px-2 py-1 text-[11px] text-ink-muted hover:text-foreground"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          title={`Delete ${productName}`}
          className="rounded-lg p-1.5 border border-border bg-surface text-ink-muted hover:text-rose-600 hover:border-rose-200 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
