import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface-muted/50 no-print">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-tight text-foreground"
            >
              paila<span className="text-terracotta">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-muted">
              Thoughtful everyday carry, specialty Ilam coffee, stoneware, and handmade
              lokta lighting designed in Kathmandu and crafted in small runs.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-esewa/30 bg-esewa/10 px-3 py-1.5 text-xs font-medium text-esewa-dark">
              <span className="h-2 w-2 rounded-full bg-esewa" />
              Verified eSewa ePay v2 checkout
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground/85">
              <li>
                <Link href="/#catalog" className="hover:text-accent transition-colors">
                  All products
                </Link>
              </li>
              <li>
                <Link href="/?category=carry#catalog" className="hover:text-accent transition-colors">
                  Carry &amp; Packs
                </Link>
              </li>
              <li>
                <Link href="/?category=coffee-brew#catalog" className="hover:text-accent transition-colors">
                  Coffee &amp; Brew
                </Link>
              </li>
              <li>
                <Link href="/?category=homeware#catalog" className="hover:text-accent transition-colors">
                  Homeware &amp; Textiles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Store
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground/85">
              <li>
                <Link href="/checkout" className="hover:text-accent transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-accent transition-colors">
                  Sign in / Admin
                </Link>
              </li>
              <li className="text-ink-muted">Patan, Lalitpur, Nepal</li>
              <li className="text-ink-muted">hello@paila.com.np</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <p>&copy; 2026 Paila Goods. All rights reserved.</p>
          <p>Prices shown in Nepalese Rupees (NPR).</p>
        </div>
      </div>
    </footer>
  );
}
