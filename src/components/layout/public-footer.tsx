import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link
              href="/"
              className="font-editorial text-2xl font-semibold tracking-tight text-foreground"
            >
              stylo.
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Your wardrobe. Your lifestyle. Your personal stylist. Built to
              help you make better use of the clothes you already own and make
              more intentional fashion decisions.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/features" className="hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About Stylo
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-foreground">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
              Legal
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms of Service (Draft)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/70 pt-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Stylo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
