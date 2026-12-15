"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  Compass,
  LayoutDashboard,
  Menu,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LogoutButton } from "@/features/authentication/components/logout-button";
import { cn } from "@/utils/cn";

interface NavItem {
  label: string;
  href?: string;
  icon: LucideIcon;
  comingSoon?: boolean;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wardrobe", icon: Shirt, comingSoon: true },
  { label: "AI Stylist", icon: Sparkles, comingSoon: true },
  { label: "Discover", icon: Compass, comingSoon: true },
  { label: "Profile", href: "/profile", icon: User },
];

const SECONDARY_NAV_ITEMS: NavItem[] = [
  { label: "Smart Buy", icon: ShoppingBag, comingSoon: true },
  { label: "Outfit Calendar", icon: CalendarDays, comingSoon: true },
  { label: "Wardrobe Insights", icon: BarChart3, comingSoon: true },
  { label: "Style Evolution", icon: TrendingUp, comingSoon: true },
];

interface DashboardShellProps {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  initials: string;
  isDemo?: boolean;
  children: React.ReactNode;
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;

        if (item.comingSoon || !item.href) {
          return (
            <li key={item.label}>
              <span
                aria-disabled="true"
                className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground/70"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  Soon
                </Badge>
              </span>
            </li>
          );
        }

        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.label}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/85 hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function DashboardShell({
  displayName,
  email,
  avatarUrl,
  initials,
  isDemo = false,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="font-editorial text-2xl font-semibold tracking-tight text-foreground"
        >
          stylo.
        </Link>
        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <nav aria-label="Primary workspace navigation">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <NavList
            items={PRIMARY_NAV_ITEMS}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        </nav>

        <Separator />

        <nav aria-label="Secondary upcoming tools">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            More Tools
          </p>
          <NavList
            items={SECONDARY_NAV_ITEMS}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        </nav>
      </div>

      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/settings"
          onClick={onNavigate}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/settings"
              ? "bg-primary text-primary-foreground"
              : "text-foreground/85 hover:bg-muted hover:text-foreground"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Settings</span>
        </Link>
        <LogoutButton className="w-full px-3 text-muted-foreground hover:text-foreground" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <div
            className="fixed inset-0 bg-foreground/25 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] border-r border-border bg-card shadow-lg">
            {sidebarContent(() => setDrawerOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main content area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              href="/dashboard"
              className="font-editorial text-xl font-semibold text-foreground lg:hidden"
            >
              stylo.
            </Link>
          </div>

          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-muted"
          >
            <Avatar className="h-8 w-8">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={displayName} />
              ) : null}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="hidden text-left sm:block">
              <p className="max-w-[160px] truncate text-xs font-medium text-foreground">
                {displayName}
              </p>
              <p className="max-w-[160px] truncate text-[11px] text-muted-foreground">
                {email}
              </p>
            </div>
          </Link>
        </header>

        {isDemo ? (
          <div
            role="status"
            className="border-b border-border bg-[var(--pastel-blush)]/75 px-4 py-2 text-center text-xs text-[var(--pastel-blush-foreground)] sm:px-6"
          >
            <strong>Local Demo Mode</strong> — Previewing Stylo without
            Supabase. Profile edits stay in a temporary browser cookie and demo
            mode is disabled in production.
          </div>
        ) : null}

        <main
          id="dashboard-main"
          className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
