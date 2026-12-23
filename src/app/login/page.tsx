import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

async function LoginContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ next?: string }>;
}) {
  await connection();
  const user = await getCurrentUser();
  const { next } = await searchParamsPromise;

  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/");
  }

  return <LoginForm nextPath={next} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-tight text-foreground"
          >
            paila<span className="text-terracotta">.</span>
          </Link>
          <Link href="/" className="text-sm text-ink-muted hover:text-foreground transition-colors">
            &larr; Back to storefront
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-14">
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-3xl bg-surface-muted animate-pulse" />}>
          <LoginContent searchParamsPromise={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
