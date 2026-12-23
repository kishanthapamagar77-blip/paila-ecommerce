"use client";

import { useState, useTransition } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { updateOrderStatusAction, verifyOrderPaymentAction } from "@/actions/admin";
import { ORDER_STATUS_VALUES } from "@/lib/validators";

export function AdminOrderControls({
  orderId,
  currentStatus,
  hasPayment,
}: {
  orderId: string;
  currentStatus: string;
  hasPayment: boolean;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [pendingStatus, startStatusTransition] = useTransition();
  const [pendingVerify, startVerifyTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleStatusChange = (nextStatus: string) => {
    setStatus(nextStatus);
    setFeedback(null);
    startStatusTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.ok) {
        setStatus(currentStatus);
        setFeedback(res.error || "Failed to update.");
      } else {
        setFeedback(`Updated to ${nextStatus}`);
      }
    });
  };

  const handleVerify = () => {
    setFeedback(null);
    startVerifyTransition(async () => {
      const res = await verifyOrderPaymentAction(orderId);
      setFeedback(res.message);
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          disabled={pendingStatus}
          onChange={(e) => handleStatusChange(e.target.value)}
          aria-label="Order status"
          className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none disabled:opacity-60"
        >
          {ORDER_STATUS_VALUES.map((val) => (
            <option key={val} value={val}>
              {val}
            </option>
          ))}
        </select>

        {hasPayment && (
          <button
            type="button"
            onClick={handleVerify}
            disabled={pendingVerify}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-esewa/40 bg-esewa/10 px-2.5 text-[11px] font-semibold text-esewa-dark hover:bg-esewa/20 disabled:opacity-60 transition-colors"
            title="Live-check payment status with eSewa"
          >
            {pendingVerify ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            Verify eSewa
          </button>
        )}
      </div>
      {feedback && (
        <p className="text-[11px] text-ink-muted max-w-[230px] leading-snug">{feedback}</p>
      )}
    </div>
  );
}
