"use client";

import { useActionState } from "react";
import { Loader2, Plus } from "lucide-react";
import { createCategoryAction, type AdminFormState } from "@/actions/admin";

const initialState: AdminFormState = {};

export function CategoryQuickAdd() {
  const [state, formAction, pending] = useActionState(createCategoryAction, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-border bg-surface p-4"
    >
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mr-1">
        New category
      </span>
      <input
        name="name"
        type="text"
        required
        placeholder="e.g. Apparel"
        className="h-9 w-44 rounded-full border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none"
      />
      <input
        name="description"
        type="text"
        placeholder="Short description (optional)"
        className="h-9 w-56 rounded-full border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-white hover:bg-accent disabled:opacity-60 transition-colors"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
        Add
      </button>
      {state.error && <span className="text-xs text-rose-700">{state.error}</span>}
      {state.success && <span className="text-xs text-emerald-700">{state.success}</span>}
    </form>
  );
}
