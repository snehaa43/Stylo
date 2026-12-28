"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Smartphone, X } from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { Button } from "@/components/ui/button";
import { useClientAuthStatus } from "@/hooks/use-client-auth-status";
import { cn } from "@/utils/cn";

const PUBLIC_NAV_LINKS = [
  { id: "features", href: "/#features", label: "Features" },
  { id: "about", href: "/#about", label: "About" },
  { id: "privacy", href: "/#privacy", label: "Privacy" },
] as const;

interface PublicHeaderProps {
  isAuthenticated?: boolean;
}

export function PublicHeader({
  isAuthenticated: initialAuthenticated = false,
}: PublicHeaderProps) {
  const pathname = usePathname();
  const isAuthenticated = useClientAuthStatus(initialAuthenticated);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);

  const isLanding = pathname === "/";

  useEffect(() => {
    if (!appModalOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAppModalOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [appModalOpen]);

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
    <>
      <header
        className={cn(
          "z-40 transition-colors duration-300",
          isLanding
            ? "fixed inset-x-0 top-0 border-b border-transparent bg-gradient-to-b from-[#070606]/75 via-[#070606]/30 to-transparent text-white"
            : "sticky top-0 border-b border-border bg-background/90 text-foreground backdrop-blur-md"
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

          {/* Right: App + Sign in + Warm Champagne CTA on landing */}
          <div className="hidden items-center justify-end gap-4 md:flex">
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-all",
                isLanding
                  ? "border-white/30 bg-white/10 text-white backdrop-blur-sm hover:border-white/50 hover:bg-white/20"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              App
            </button>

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
          <div className="flex justify-end gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
                isLanding
                  ? "border-white/25 bg-black/45 text-white backdrop-blur-md"
                  : "border-border bg-card text-foreground"
              )}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              App
            </button>
            <button
              type="button"
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
                isLanding
                  ? "border-white/20 bg-black/45 text-white backdrop-blur-md"
                  : "border-border bg-card text-foreground"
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
                : "border-border bg-background text-foreground"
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
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAppModalOpen(true);
                }}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                  isLanding
                    ? "text-white/80 hover:bg-white/10 hover:text-white"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                App
              </button>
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

      {appModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stylo-app-coming-soon-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm"
          onClick={() => setAppModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#d6c9bc] bg-white p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setAppModalOpen(false)}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center text-[#6b5a4e] transition-colors hover:bg-[#faf7f2] hover:text-[#3b2112]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center border border-[#e5dfd7] bg-[#faf7f2] text-[#3b2112]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7a5b47]">
              Stylo Mobile App
            </p>

            <h2
              id="stylo-app-coming-soon-title"
              className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#3b2112]"
            >
              Coming soon
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#6b5a4e]">
              The Stylo mobile app for iOS and Android is on the way. Until
              then, enjoy your complete digital wardrobe and AI Stylist right
              here on the web.
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setAppModalOpen(false)}
                className="inline-flex cursor-pointer items-center justify-center border border-[#3b2112] bg-[#3b2112] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#56331c]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
