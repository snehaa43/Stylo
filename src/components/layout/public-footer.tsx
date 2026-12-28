"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { useClientAuthStatus } from "@/hooks/use-client-auth-status";

interface PublicFooterProps {
  isAuthenticated?: boolean;
}

export function PublicFooter({
  isAuthenticated: initialAuthenticated = false,
}: PublicFooterProps) {
  const pathname = usePathname();
  const isAuthenticated = useClientAuthStatus(initialAuthenticated);
  const isLanding = pathname === "/";

  function handleSectionClick(
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    sectionId: "top" | "features" | "about" | "privacy"
  ) {
    if (!isLanding) {
      if (sectionId === "top") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("stylo:scroll-section", { detail: { section: sectionId } })
    );
  }

  return (
    <footer className="relative z-10 border-t border-white/12 bg-[#070606] text-white">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        {/* Top editorial CTA band */}
        <div className="flex flex-col gap-6 border-b border-white/10 py-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#EBE1CC]/75">
              Your Personal Fashion Companion
            </p>
            <h2 className="font-editorial text-3xl font-normal tracking-tight text-white sm:text-4xl">
              Dress intentionally with the wardrobe you already own.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={isAuthenticated ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 rounded-full bg-[#EBE1CC] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#141210] transition-colors hover:bg-[#f6efe0]"
            >
              {isAuthenticated ? "Enter Wardrobe" : "Get started free"}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={(e) => handleSectionClick(e, "top")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main structured footer columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-5">
            <Link
              href="/"
              aria-label="Stylo"
              onClick={(e) => handleSectionClick(e, "top")}
              className="inline-flex items-center text-white transition-opacity hover:opacity-85"
            >
              <StyloWordmark sizeClassName="h-7" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              Organize your digital closet, discover your Style DNA, and get
              grounded outfit recommendations built around your real wardrobe,
              weather, and lifestyle.
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#EBE1CC]/60">
              Modern &amp; Indian Wardrobes · Privacy-First
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBE1CC]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li>
                <Link
                  href="/#features"
                  onClick={(e) => handleSectionClick(e, "features")}
                  className="transition-colors hover:text-white"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  onClick={(e) => handleSectionClick(e, "about")}
                  className="transition-colors hover:text-white"
                >
                  About Stylo
                </Link>
              </li>
              <li>
                <Link
                  href="/#privacy"
                  onClick={(e) => handleSectionClick(e, "privacy")}
                  className="transition-colors hover:text-white"
                >
                  Privacy &amp; Control
                </Link>
              </li>
            </ul>
          </div>

          {/* Experience */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBE1CC]">
              Experience
            </h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li>
                <Link
                  href="/wardrobe"
                  className="transition-colors hover:text-white"
                >
                  Digital Wardrobe
                </Link>
              </li>
              <li>
                <Link
                  href="/style-dna"
                  className="transition-colors hover:text-white"
                >
                  Style DNA
                </Link>
              </li>
              <li>
                <Link
                  href="/stylist"
                  className="transition-colors hover:text-white"
                >
                  AI Stylist
                </Link>
              </li>
              <li>
                <Link
                  href="/smart-buy"
                  className="transition-colors hover:text-white"
                >
                  Smart Buy &amp; Insights
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Legal */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBE1CC]">
              Account &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link
                      href="/dashboard"
                      className="font-medium text-[#EBE1CC] transition-colors hover:text-white"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/profile"
                      className="transition-colors hover:text-white"
                    >
                      Profile
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      href="/signup"
                      className="font-medium text-[#EBE1CC] transition-colors hover:text-white"
                    >
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/login"
                      className="transition-colors hover:text-white"
                    >
                      Sign in
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-white"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Stylo. All rights reserved.</p>
          <p className="text-white/40">
            Your wardrobe. Your lifestyle. Your personal stylist.
          </p>
        </div>
      </div>
    </footer>
  );
}
