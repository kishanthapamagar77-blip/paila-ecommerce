import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth";
import { AdminSidebar } from "@/components/AdminSidebar";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await requireAdminPage();

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      <AdminSidebar userName={user.name} userEmail={user.email} />
      <main className="flex-1 min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-ink-muted">
          Verifying admin session...
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
