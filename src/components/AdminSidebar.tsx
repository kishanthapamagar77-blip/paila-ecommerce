"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingCart,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/payments", label: "eSewa Payments", icon: CreditCard },
];

export function AdminSidebar({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex w-full flex-col border-b border-border bg-surface lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-6 py-5 border-b border-border">
        <Link href="/admin" className="flex items-baseline gap-2">
          <span className="font-serif text-2xl font-semibold tracking-tight text-foreground">
            paila<span className="text-terracotta">.</span>
          </span>
          <span className="rounded-full bg-surface-muted border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            Admin
          </span>
        </Link>
        <Link
          href="/"
          className="lg:hidden inline-flex items-center gap-1 text-xs text-ink-muted hover:text-foreground"
        >
          Store <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:space-y-1 lg:px-4 lg:py-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "text-ink-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="hidden lg:block pt-5 mt-5 border-t border-border">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>View storefront</span>
          </Link>
        </div>
      </nav>

      <div className="hidden lg:flex items-center justify-between gap-2 border-t border-border px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{userName}</p>
          <p className="truncate text-xs text-ink-muted">{userEmail}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            title="Sign out"
            className="rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
