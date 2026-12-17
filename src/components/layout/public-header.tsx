"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

const PUBLIC_NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
] as const;

interface PublicHeaderProps {
  isAuthenticated?: boolean;
}

export function PublicHeader({ isAuthenticated = false }: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overDarkBand, setOverDarkBand] = useState(false);

  const isLanding = pathname === "/";

  useEffect(() => {
    if (!isLanding) {
      setOverDarkBand(false);
      return;
    }

    function onThemeChange(event: Event) {
      const custom = event as CustomEvent<{ dark?: boolean }>;
      setOverDarkBand(Boolean(custom.detail?.dark));
    }

    window.addEventListener("stylo:landing-theme", onThemeChange);
    return () => {
      window.removeEventListener("stylo:landing-theme", onThemeChange);
    };
  }, [isLanding]);

  const darkHeader = isLanding && overDarkBand;

  return (
    <header
      className={cn(
        "z-40 border-b backdrop-blur-md transition-colors duration-300",
        isLanding ? "fixed inset-x-0 top-0" : "sticky top-0",
        darkHeader
          ? "border-[#faf7f2]/10 bg-[#1a1113]/65 text-[#faf7f2]"
          : "border-[#231814]/8 bg-[#faf7f2]/85 text-[#1f1714]"
      )}
    >
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-2 items-center px-5 sm:px-8 md:grid-cols-3 lg:px-12">
        {/* Left: clean wordmark */}
        <div className="flex items-center">
          <Link
            href="/"
            className="font-editorial text-2xl font-semibold tracking-tight"
            onClick={() => setMobileMenuOpen(false)}
          >
            stylo.
          </Link>
        </div>

        {/* Center: uncluttered nav links */}
        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-8 md:flex"
        >
          {PUBLIC_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-opacity hover:opacity-100",
                pathname === link.href ? "opacity-100" : "opacity-70"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: clean Sign in + Burgundy CTA */}
        <div className="hidden items-center justify-end gap-4 md:flex">
          {isAuthenticated ? (
            <Button
              asChild
              size="sm"
              className="rounded-full bg-[var(--cta)] px-5 text-xs font-medium text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
            >
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium opacity-80 transition-opacity hover:opacity-100"
              >
                Sign in
              </Link>
              <Button
                asChild
                size="sm"
                className="rounded-full bg-[var(--cta)] px-5 text-xs font-medium text-[var(--cta-foreground)] shadow-[0_6px_18px_-6px_rgba(155,35,53,0.55)] hover:bg-[var(--cta-hover)]"
              >
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex justify-end md:hidden">
          <button
            type="button"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
              darkHeader
                ? "border-[#faf7f2]/25 bg-[#1a1113]/70 text-[#faf7f2]"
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
          className="border-t border-border bg-[#faf7f2] px-5 py-4 text-[#1f1714] shadow-lg md:hidden"
        >
          <div className="flex flex-col space-y-2">
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
                  pathname === link.href
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-3">
              {isAuthenticated ? (
                <Button
                  asChild
                  className="w-full rounded-full bg-[var(--cta)] text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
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
                  <Button asChild variant="outline" className="w-full rounded-full">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign in
                    </Link>
                  </Button>
                  <Button
                    asChild
                    className="w-full rounded-full bg-[var(--cta)] text-[var(--cta-foreground)] hover:bg-[var(--cta-hover)]"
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
