"use client";

import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { retryEsewaPaymentAction } from "@/actions/checkout";
import { submitEsewaPostForm } from "@/lib/esewa-client";

export function RetryEsewaButton({ orderId, label = "Pay again with eSewa" }: { orderId: string; label?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRetry = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await retryEsewaPaymentAction(orderId);
      if (!result.ok || !result.formUrl || !result.fields) {
        setError(result.error || "Could not restart payment.");
        setLoading(false);
        return;
      }
      submitEsewaPostForm(result.formUrl, result.fields);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleRetry}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-esewa px-6 py-3 text-sm font-semibold text-white hover:bg-esewa-dark disabled:opacity-60 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Connecting to eSewa...
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4" />
            {label}
          </>
        )}
      </button>
      {error && <p className="text-xs text-rose-700">{error}</p>}
    </div>
  );
}
