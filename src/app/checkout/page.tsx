import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CheckoutClient } from "@/components/CheckoutClient";

async function CheckoutLoader() {
  await connection();
  const user = await getCurrentUser();
  const esewaEnv = process.env.ESEWA_ENV === "production" ? "production" : "sandbox";

  return (
    <CheckoutClient
      defaultName={user?.name}
      defaultEmail={user?.email}
      esewaEnv={esewaEnv}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-background" />}>
        <SiteHeader />
      </Suspense>

      <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            Secure Checkout
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight">
            Complete your order
          </h1>
        </div>
        <Suspense
          fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}
        >
          <CheckoutLoader />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
