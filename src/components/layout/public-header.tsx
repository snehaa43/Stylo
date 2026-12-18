"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

const PUBLIC_NAV_LINKS = [
  { id: "features", href: "/#features", label: "Features" },
  { id: "about", href: "/#about", label: "About" },
  { id: "privacy", href: "/#privacy", label: "Privacy" },
] as const;

interface PublicHeaderProps {
  isAuthenticated?: boolean;
}

export function PublicHeader({ isAuthenticated = false }: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLanding = pathname === "/";

  function handleSectionClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "top" | "features" | "about" | "privacy"
  ) {
    setMobileMenuOpen(false);
    if (!isLanding) return;
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("stylo:scroll-section", { detail: { section: sectionId } })
    );
  }

  return (
    <header
      className={cn(
        "z-40 transition-colors duration-300",
        isLanding
          ? "fixed inset-x-0 top-0 border-b border-transparent bg-gradient-to-b from-[#070606]/75 via-[#070606]/30 to-transparent text-white"
          : "sticky top-0 border-b border-[#231814]/8 bg-[#faf7f2]/90 text-[#1f1714] backdrop-blur-md"
      )}
    >
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-2 items-center px-6 sm:px-10 md:grid-cols-3 lg:px-14">
        {/* Left: clean wordmark */}
        <div className="flex items-center">
          <Link
            href="/"
            aria-label="Stylo"
            className="inline-flex items-center transition-opacity hover:opacity-85"
            onClick={(e) => handleSectionClick(e, "top")}
          >
            <StyloWordmark sizeClassName="h-6 sm:h-7" />
          </Link>
        </div>

        {/* Center: minimal wide-tracked nav links that scroll smoothly on home page */}
        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-8 md:flex"
        >
          {PUBLIC_NAV_LINKS.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              onClick={(e) => handleSectionClick(e, link.id)}
              className={cn(
                "transition-opacity hover:opacity-100",
                isLanding
                  ? "text-[11px] font-medium uppercase tracking-[0.2em] text-white/80 hover:text-white"
                  : cn(
                      "text-sm font-medium",
                      pathname === `/${link.id}` ? "opacity-100" : "opacity-70"
                    )
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Sign in + Warm Champagne CTA on landing */}
        <div className="hidden items-center justify-end gap-5 md:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={cn(
                "inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all",
                isLanding
                  ? "bg-[#EBE1CC] text-[#141210] shadow-[0_8px_24px_-6px_rgba(235,225,204,0.4)] hover:bg-[#f6efe0]"
                  : "bg-[var(--cta)] text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
              )}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  "text-xs font-medium tracking-wide transition-opacity hover:opacity-100",
                  isLanding ? "text-white/85" : "text-sm opacity-80"
                )}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={cn(
                  "inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all",
                  isLanding
                    ? "bg-[#EBE1CC] text-[#141210] shadow-[0_8px_24px_-6px_rgba(235,225,204,0.4)] hover:bg-[#f6efe0]"
                    : "bg-[var(--cta)] text-[var(--cta-foreground)] shadow-[0_6px_18px_-6px_rgba(155,35,53,0.55)] hover:bg-[var(--cta-hover)]"
                )}
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex justify-end md:hidden">
          <button
            type="button"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
              isLanding
                ? "border-white/20 bg-black/45 text-white backdrop-blur-md"
                : "border-[#231814]/15 bg-[#fffdfa] text-[#1f1714]"
            )}
            aria-expanded={mobileMenuOpen}
            aria-controls="public-mobile-nav"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="public-mobile-nav"
          aria-label="Mobile navigation"
          className={cn(
            "border-t px-6 py-5 shadow-xl md:hidden",
            isLanding
              ? "border-white/10 bg-[#0b0908]/95 text-white backdrop-blur-lg"
              : "border-border bg-[#faf7f2] text-[#1f1714]"
          )}
        >
          <div className="flex flex-col space-y-2">
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                onClick={(e) => handleSectionClick(e, link.id)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isLanding
                    ? "text-white/80 hover:bg-white/10 hover:text-white"
                    : pathname === `/${link.id}`
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-3">
              {isAuthenticated ? (
                <Button
                  asChild
                  className={cn(
                    "w-full rounded-full",
                    isLanding
                      ? "bg-[#EBE1CC] text-[#141210] hover:bg-[#f6efe0]"
                      : "bg-[var(--cta)] text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
                  )}
                >
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Go to Dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    asChild
                    variant="outline"
                    className={cn(
                      "w-full rounded-full",
                      isLanding
                        ? "border-white/25 bg-transparent text-white hover:bg-white/10"
                        : ""
                    )}
                  >
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign in
                    </Link>
                  </Button>
                  <Button
                    asChild
                    className={cn(
                      "w-full rounded-full",
                      isLanding
                        ? "bg-[#EBE1CC] text-[#141210] hover:bg-[#f6efe0]"
                        : "bg-[var(--cta)] text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
                    )}
                  >
                    <Link
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Get started
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
