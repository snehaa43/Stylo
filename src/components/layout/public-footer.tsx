"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";

export function PublicFooter() {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  function handleSectionClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "top" | "features" | "about" | "privacy"
  ) {
    if (!isLanding) return;
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("stylo:scroll-section", { detail: { section: sectionId } })
    );
  }

  return (
    <footer className="border-t border-white/10 bg-[#070606] text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-10 lg:px-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link
              href="/"
              aria-label="Stylo"
              onClick={(e) => handleSectionClick(e, "top")}
              className="inline-flex items-center text-white transition-opacity hover:opacity-85"
            >
              <StyloWordmark sizeClassName="h-7" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-white/60">
              Your wardrobe. Your lifestyle. Your personal stylist. Built to
              help you make better use of the clothes you already own and make
              more intentional fashion decisions.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EBE1CC]/85">
              Product
            </h2>
            <ul className="space-y-2 text-sm text-white/65">
              <li>
                <Link
                  href="/#features"
                  onClick={(e) => handleSectionClick(e, "features")}
                  className="hover:text-white"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  onClick={(e) => handleSectionClick(e, "about")}
                  className="hover:text-white"
                >
                  About Stylo
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="font-medium text-[#EBE1CC] hover:underline"
                >
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EBE1CC]/85">
              Legal
            </h2>
            <ul className="space-y-2 text-sm text-white/65">
              <li>
                <Link
                  href="/#privacy"
                  onClick={(e) => handleSectionClick(e, "privacy")}
                  className="hover:text-white"
                >
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms of Service (Draft)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-white/45">
          <p>© {new Date().getFullYear()} Stylo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
