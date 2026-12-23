import Link from "next/link";
import { LayoutDashboard, LogIn, LogOut, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { CartButton } from "@/components/CartButton";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-tight text-foreground"
          >
            paila<span className="text-terracotta">.</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-ink-muted">
            <Link href="/#catalog" className="hover:text-foreground transition-colors">
              Shop all
            </Link>
            <Link href="/?category=carry#catalog" className="hover:text-foreground transition-colors">
              Carry
            </Link>
            <Link href="/?category=coffee-brew#catalog" className="hover:text-foreground transition-colors">
              Coffee
            </Link>
            <Link href="/?category=homeware#catalog" className="hover:text-foreground transition-colors">
              Homeware
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {user ? (
            <>
              {user.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted border border-border px-3.5 py-2 text-xs sm:text-sm font-medium text-foreground hover:border-foreground/30 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-accent" />
                  <span>Admin</span>
                </Link>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-ink-muted px-2">
                  <User className="h-4 w-4" />
                  {user.name.split(" ")[0]}
                </span>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-medium text-ink-muted hover:text-foreground hover:bg-surface-muted transition-colors"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-ink-muted hover:text-foreground hover:bg-surface-muted transition-colors"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
          <CartButton />
        </div>
      </div>
    </header>
  );
}
