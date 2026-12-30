import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isLocalDemoHostname,
  isLocalDevEnvironment,
  LOCAL_DEMO_COOKIE,
} from "@/lib/auth/local-demo";
import type { Database } from "@/types/database";
import { isSupabaseConfigured } from "./env";

const PROTECTED_PREFIXES = [
  "/onboarding",
  "/dashboard",
  "/discover",
  "/style-dna",
  "/wardrobe",
  "/stylist",
  "/outfits",
  "/calendar",
  "/outfit-check",
  "/outfit-rescue",
  "/smart-buy",
  "/wardrobe-insights",
  "/style-evolution",
  "/history",
  "/chat",
  "/profile",
  "/settings",
] as const;
const AUTH_GUEST_ONLY_ROUTES = ["/login", "/signup"] as const;

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isGuestOnlyAuthRoute(pathname: string): boolean {
  return AUTH_GUEST_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Strictly local development on localhost only: allow Demo Login cookie
  // without touching production auth behavior.
  if (
    isLocalDevEnvironment() &&
    isLocalDemoHostname(request.nextUrl.hostname) &&
    request.cookies.get(LOCAL_DEMO_COOKIE)?.value === "1"
  ) {
    if (isGuestOnlyAuthRoute(pathname)) {
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = "/dashboard";
      dashboardUrl.search = "";
      return NextResponse.redirect(dashboardUrl);
    }
    return NextResponse.next({ request });
  }

  if (!isSupabaseConfigured()) {
    // Fail closed on protected routes even if env vars are not configured yet.
    if (isProtectedRoute(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next({ request });
  }

  const needsAuthCheck =
    isProtectedRoute(pathname) || isGuestOnlyAuthRoute(pathname);

  // Skip the remote Supabase Auth round-trip on completely public pages when
  // the visitor has no Supabase auth cookie at all (makes landing/docs instant).
  if (!needsAuthCheck) {
    const hasSupabaseCookie = request.cookies
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    if (!hasSupabaseCookie) {
      return NextResponse.next({ request });
    }
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // IMPORTANT: Always verify identity with getUser() on the server rather than
  // trusting getSession(), which only reads unverified cookie state.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedRoute(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isGuestOnlyAuthRoute(pathname)) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return supabaseResponse;
}
