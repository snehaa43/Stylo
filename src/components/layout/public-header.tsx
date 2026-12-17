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
        "z-40 transition-colors duration-300",
        isLanding
          ? "fixed inset-x-0 top-0 bg-transparent"
          : "sticky top-0 border-b border-border/80 bg-background/90 backdrop-blur-md",
        darkHeader ? "text-[#f6f4ec]" : "text-[#1e2a21]"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-10 lg:px-16">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            className="flex flex-col leading-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="font-editorial text-2xl font-semibold tracking-tight">
              stylo.
            </span>
            <span
              className={cn(
                "mt-0.5 hidden font-mono text-[8px] uppercase tracking-[0.22em] sm:inline",
                darkHeader ? "text-[#dce6d9]/75" : "text-[#506053]"
              )}
            >
              WARDROBE · STYLE DNA · STYLIST
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 md:flex"
          >
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.18em] transition-opacity hover:opacity-100",
                  pathname === link.href ? "opacity-100 font-semibold" : "opacity-75"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Button
              asChild
              size="sm"
              className="rounded-full bg-[var(--tomato)] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--tomato-foreground)] hover:bg-[var(--tomato-hover)]"
            >
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  "rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                  darkHeader
                    ? "text-[#f6f4ec]/90 hover:bg-[#f6f4ec]/10"
                    : "text-[#1e2a21]/85 hover:bg-[#1e2a21]/6"
                )}
              >
                Sign in
              </Link>
              <Button
                asChild
                size="sm"
                className="rounded-full bg-[var(--tomato)] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--tomato-foreground)] shadow-[0_6px_18px_-6px_rgba(223,67,41,0.55)] hover:bg-[var(--tomato-hover)]"
              >
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors md:hidden",
            darkHeader
              ? "border-[#f6f4ec]/30 bg-[#1c2a20]/70 text-[#f6f4ec]"
              : "border-[#1e2a21]/20 bg-[#fdfcf8]/90 text-[#1e2a21]"
          )}
          aria-expanded={mobileMenuOpen}
          aria-controls="public-mobile-nav"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="public-mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-[#f6f4ec] px-5 py-4 text-[#1e2a21] shadow-lg md:hidden"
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
                  className="w-full rounded-full bg-[var(--tomato)] text-[var(--tomato-foreground)] hover:bg-[var(--tomato-hover)]"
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
                    className="w-full rounded-full bg-[var(--tomato)] text-[var(--tomato-foreground)] hover:bg-[var(--tomato-hover)]"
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
