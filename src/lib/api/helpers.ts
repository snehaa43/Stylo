import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "./rate-limit";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export interface AuthRouteContext {
  user: User;
  supabase: Awaited<ReturnType<typeof createClient>>;
}

/**
 * Authenticates every private API Route Handler strictly on the server via
 * `supabase.auth.getUser()`. Never accepts or trusts a browser-supplied userId.
 */
export async function requireApiUser(): Promise<
  { ctx: AuthRouteContext; errorResponse?: never } | { ctx?: never; errorResponse: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      errorResponse: jsonError(
        "Backend services are not configured yet. Configure Supabase environment variables or enable NEXT_PUBLIC_USE_MOCKS=true for mock mode.",
        503
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      errorResponse: jsonError("Authentication required.", 401),
    };
  }

  return { ctx: { user, supabase } };
}

export function enforceUserRateLimit(
  userId: string,
  scope: "ai" | "upload" | "weather" | "account" | "affiliate",
  limit = scope === "ai" ? 20 : scope === "account" ? 5 : 30,
  windowMs = 60_000
): NextResponse | null {
  const result = checkRateLimit(`${scope}:${userId}`, limit, windowMs);
  if (!result.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many requests. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(result.retryAfterSeconds) },
      }
    );
  }
  return null;
}

export function parsePagination(request: NextRequest, defaultPageSize = 12) {
  const pageRaw = Number(request.nextUrl.searchParams.get("page") ?? "1");
  const sizeRaw = Number(
    request.nextUrl.searchParams.get("pageSize") ?? String(defaultPageSize)
  );
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const pageSize =
    Number.isFinite(sizeRaw) && sizeRaw >= 1
      ? Math.min(50, Math.floor(sizeRaw))
      : defaultPageSize;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { page, pageSize, from, to };
}
