import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { sanitizeRedirectPath } from "@/utils/redirect";

function buildRedirectUrl(request: NextRequest, pathWithQuery: string): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");

  if (forwardedHost) {
    const proto =
      forwardedProto === "https" || forwardedProto === "http"
        ? forwardedProto
        : request.nextUrl.protocol.replace(":", "");
    return `${proto}://${forwardedHost}${pathWithQuery}`;
  }

  return `${request.nextUrl.origin}${pathWithQuery}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const providerError = searchParams.get("error");
  const code = searchParams.get("code");
  const next = sanitizeRedirectPath(searchParams.get("next"), "/dashboard");

  if (providerError) {
    return NextResponse.redirect(
      buildRedirectUrl(request, "/login?error=oauth_error")
    );
  }

  if (!code) {
    return NextResponse.redirect(
      buildRedirectUrl(request, "/login?error=missing_code")
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(
      buildRedirectUrl(request, "/login?error=auth_unavailable")
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      buildRedirectUrl(request, "/login?error=auth_callback_failed")
    );
  }

  return NextResponse.redirect(buildRedirectUrl(request, next));
}
