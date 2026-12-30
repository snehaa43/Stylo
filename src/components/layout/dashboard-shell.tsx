"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bookmark,
  CalendarDays,
  Camera,
  Compass,
  Dna,
  History,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageCircle,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { LogoutButton } from "@/features/authentication/components/logout-button";
import { cn } from "@/utils/cn";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Primary navigation focused on the 5 core areas (PRD §11.3).
 */
const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wardrobe", href: "/wardrobe", icon: Shirt },
  { label: "AI Stylist", href: "/stylist", icon: Sparkles },
  { label: "Discover", href: "/discover", icon: Compass },
];

/**
 * Clearly grouped secondary navigation (PRD §11.3 + docs/DECISIONS.md).
 */
const STYLING_TOOLS_NAV: NavItem[] = [
  { label: "Style DNA", href: "/style-dna", icon: Dna },
  { label: "Saved Outfits", href: "/outfits", icon: Bookmark },
  { label: "Outfit Rescue", href: "/outfit-rescue", icon: LifeBuoy },
  { label: "Reality Check", href: "/outfit-check", icon: Camera },
  { label: "Stylo Chat", href: "/chat", icon: MessageCircle },
];

const PLANNING_INSIGHTS_NAV: NavItem[] = [
  { label: "Smart Buy", href: "/smart-buy", icon: ShoppingBag },
  { label: "Outfit Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Outfit History", href: "/history", icon: History },
  { label: "Wardrobe Insights", href: "/wardrobe-insights", icon: BarChart3 },
  { label: "Style Evolution", href: "/style-evolution", icon: TrendingUp },
];

interface DashboardShellProps {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  initials: string;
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
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground/85 hover:bg-accent/70 hover:text-foreground"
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
          aria-label="Stylo"
          onClick={onNavigate}
          className="inline-flex items-center text-foreground transition-opacity hover:opacity-80"
        >
          <StyloWordmark sizeClassName="h-6" />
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

      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <nav aria-label="Primary workspace navigation">
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Primary
          </p>
          <NavList
            items={PRIMARY_NAV_ITEMS}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        </nav>

        <Separator />

        <nav aria-label="Styling tools navigation">
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Styling &amp; Help
          </p>
          <NavList
            items={STYLING_TOOLS_NAV}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        </nav>

        <Separator />

        <nav aria-label="Planning and insights navigation">
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Planning &amp; Insights
          </p>
          <NavList
            items={PLANNING_INSIGHTS_NAV}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        </nav>
      </div>

      <div className="space-y-1 border-t border-border p-3">
        <Link
          href="/profile"
          prefetch={false}
          onClick={onNavigate}
          aria-current={
            pathname === "/profile" || pathname.startsWith("/profile/")
              ? "page"
              : undefined
          }
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/profile" || pathname.startsWith("/profile/")
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-foreground/85 hover:bg-accent/70 hover:text-foreground"
          )}
        >
          <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Profile</span>
        </Link>
        <Link
          href="/settings"
          prefetch={false}
          onClick={onNavigate}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/settings"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-foreground/85 hover:bg-accent/70 hover:text-foreground"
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
    <div className="min-h-screen bg-transparent lg:flex">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside className="hidden w-64 shrink-0 border-r border-border bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent()}
      </aside>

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
          <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] border-r border-border bg-white shadow-lg">
            {sidebarContent(() => setDrawerOpen(false))}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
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
              aria-label="Stylo"
              className="inline-flex items-center text-foreground lg:hidden"
            >
              <StyloWordmark sizeClassName="h-5" />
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
