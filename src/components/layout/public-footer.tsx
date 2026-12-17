import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#dce6d9]/15 bg-[#1c2a20] text-[#f6f4ec]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-10 lg:px-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link
              href="/"
              className="font-editorial text-2xl font-semibold tracking-tight text-[#f6f4ec]"
            >
              stylo.
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#dce6d9]/80">
              Your wardrobe. Your lifestyle. Your personal stylist. Built to
              help you make better use of the clothes you already own and make
              more intentional fashion decisions.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dce6d9]">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-[#dce6d9]/75">
              <li>
                <Link href="/features" className="hover:text-[#f6f4ec]">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#f6f4ec]">
                  About Stylo
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="font-medium text-[var(--tomato)] hover:underline"
                >
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#f6f4ec]">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dce6d9]">
              Legal
            </h2>
            <ul className="space-y-2 text-sm text-[#dce6d9]/75">
              <li>
                <Link href="/privacy" className="hover:text-[#f6f4ec]">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#f6f4ec]">
                  Terms of Service (Draft)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#dce6d9]/15 pt-6 text-xs text-[#dce6d9]/60">
          <p>© {new Date().getFullYear()} Stylo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
