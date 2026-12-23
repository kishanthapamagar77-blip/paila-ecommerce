"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Loader2, Lock, ShieldCheck, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { createOrderAndInitiateEsewaAction } from "@/actions/checkout";
import { submitEsewaPostForm } from "@/lib/esewa-client";
import { formatNpr } from "@/lib/format";

const FREE_DELIVERY_THRESHOLD = 5000;
const STANDARD_DELIVERY_FEE = 150;

export function CheckoutClient({
  defaultName,
  defaultEmail,
  esewaEnv,
}: {
  defaultName?: string;
  defaultEmail?: string;
  esewaEnv: "sandbox" | "production";
}) {
  const { items, subtotal, hydrated } = useCart();
  const [customerName, setCustomerName] = useState(defaultName || "");
  const [customerEmail, setCustomerEmail] = useState(defaultEmail || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("Kathmandu");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const deliveryCharge =
    items.length === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const totalAmount = subtotal + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await createOrderAndInitiateEsewaAction({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingCity,
        notes,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      if (!result.ok || !result.formUrl || !result.fields) {
        setError(result.error || "Could not start eSewa checkout.");
        setSubmitting(false);
        return;
      }

      // Redirect browser via signed HTTP POST form to eSewa ePay v2
      submitEsewaPostForm(result.formUrl, result.fields);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting the server."
      );
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="py-16 text-center text-sm text-ink-muted">
        Loading your bag...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-surface p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted mb-4">
          <ShoppingBag className="h-6 w-6 text-ink-muted" />
        </div>
        <h2 className="font-serif text-2xl font-medium">Your bag is empty</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Add at least one item before proceeding to eSewa checkout.
        </p>
        <Link
          href="/#catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
        >
          Browse collection
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">Delivery details</h2>
          <p className="mt-1 text-sm text-ink-muted">
            We&apos;ll send order updates and your eSewa receipt to this email.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className="block text-sm font-medium mb-1.5">
                Full name
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Aarav Shrestha"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div>
              <label htmlFor="customerEmail" className="block text-sm font-medium mb-1.5">
                Email address
              </label>
              <input
                id="customerEmail"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div>
              <label htmlFor="customerPhone" className="block text-sm font-medium mb-1.5">
                Phone number
              </label>
              <input
                id="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="98XXXXXXXX"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="shippingAddress" className="block text-sm font-medium mb-1.5">
                Street address / Tole
              </label>
              <input
                id="shippingAddress"
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Jhamsikhel Road, Ward 3"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div>
              <label htmlFor="shippingCity" className="block text-sm font-medium mb-1.5">
                City
              </label>
              <select
                id="shippingCity"
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              >
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Bhaktapur">Bhaktapur</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Chitwan">Chitwan</option>
                <option value="Biratnagar">Biratnagar</option>
                <option value="Butwal">Butwal</option>
                <option value="Dharan">Dharan</option>
              </select>
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium mb-1.5">
                Delivery notes <span className="text-ink-muted font-normal">(optional)</span>
              </label>
              <input
                id="notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark or timing note"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight">Payment method</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-esewa/10 border border-esewa/30 px-2.5 py-1 text-xs font-semibold text-esewa-dark">
              <ShieldCheck className="h-3.5 w-3.5" />
              ePay v2
            </span>
          </div>

          <div className="mt-4 rounded-xl border-2 border-esewa bg-esewa/[0.04] p-4 flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-esewa text-white font-bold text-sm">
              e
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-foreground text-sm">
                  Pay with eSewa Digital Wallet
                </p>
                <span className="text-xs font-mono text-esewa-dark uppercase">
                  {esewaEnv}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                You will be redirected to eSewa&apos;s official checkout page with a
                server-signed HMAC-SHA256 payload. After payment, our server verifies your
                transaction directly with eSewa before confirming your order.
              </p>
            </div>
          </div>

          {esewaEnv === "sandbox" && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-semibold">
                <Info className="h-4 w-4 text-amber-700 shrink-0" />
                eSewa Sandbox Test Credentials
              </div>
              <p className="mt-1.5 text-amber-900/90 leading-relaxed">
                ID: <code className="font-mono font-semibold">9711111111</code> (or{" "}
                <code className="font-mono">9711111112</code>) &middot; Password:{" "}
                <code className="font-mono font-semibold">Nepal@123</code> &middot; MPIN:{" "}
                <code className="font-mono font-semibold">1122</code> &middot; Token:{" "}
                <code className="font-mono font-semibold">123456</code>
              </p>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full h-12 items-center justify-center gap-2 rounded-full bg-esewa px-6 text-sm font-semibold text-white hover:bg-esewa-dark disabled:opacity-60 transition-colors shadow-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirecting to eSewa...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Pay {formatNpr(totalAmount)} with eSewa
              </>
            )}
          </button>

          <Link
            href="/#catalog"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to shopping
          </Link>
        </div>
      </form>

      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6 sm:p-7">
          <h2 className="text-base font-semibold tracking-tight">Order summary</h2>
          <ul className="mt-5 divide-y divide-border">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-muted border border-border/60">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-white">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {formatNpr(item.price)} &times; {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatNpr(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span className="tabular-nums text-foreground">{formatNpr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Delivery</span>
              <span className="tabular-nums text-foreground">
                {deliveryCharge === 0 ? (
                  <span className="text-emerald-700 font-medium">Free</span>
                ) : (
                  formatNpr(deliveryCharge)
                )}
              </span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Tax</span>
              <span className="tabular-nums text-foreground">Included</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatNpr(totalAmount)}</span>
            </div>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
            Final totals and inventory are re-validated on our server against the database
            before signing your eSewa payment request.
          </p>
        </div>
      </aside>
    </div>
  );
}
