import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#faf7f2]/12 bg-[#1a1113] text-[#faf7f2]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link
              href="/"
              className="font-editorial text-2xl font-semibold tracking-tight text-[#faf7f2]"
            >
              stylo.
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#e8ddd3]/75">
              Your wardrobe. Your lifestyle. Your personal stylist. Built to
              help you make better use of the clothes you already own and make
              more intentional fashion decisions.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c8a26a]">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-[#e8ddd3]/75">
              <li>
                <Link href="/features" className="hover:text-[#faf7f2]">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#faf7f2]">
                  About Stylo
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="font-medium text-[#f08a99] hover:underline"
                >
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#faf7f2]">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c8a26a]">
              Legal
            </h2>
            <ul className="space-y-2 text-sm text-[#e8ddd3]/75">
              <li>
                <Link href="/privacy" className="hover:text-[#faf7f2]">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#faf7f2]">
                  Terms of Service (Draft)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#faf7f2]/12 pt-6 text-xs text-[#e8ddd3]/55">
          <p>© {new Date().getFullYear()} Stylo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
