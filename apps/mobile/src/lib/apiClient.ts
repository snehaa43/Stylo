import { buildSupabaseSsrCookieHeader } from "@stylo/shared";
import { handleMobileDemoApi, isMobileDemoModeActive } from "./demoMode";
import { getMobileEnv } from "./env";
import { getSupabaseClient } from "./supabase";

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/**
 * Resolves relative web paths (such as `/images/...`) returned by the Next.js
 * backend against `EXPO_PUBLIC_API_BASE_URL` so React Native `<Image />` can
 * load them seamlessly.
 */
export function resolveAssetUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const { apiBaseUrl } = getMobileEnv();
  if (!apiBaseUrl) return null;
  return `${apiBaseUrl}${url.startsWith("/") ? url : `/${url}`}`;
}

async function buildAuthHeaders(): Promise<Record<string, string>> {
  const { supabaseUrl } = getMobileEnv();
  const supabase = getSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: Record<string, string> = {};
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
    const ssrCookie = buildSupabaseSsrCookieHeader(supabaseUrl, {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_in: session.expires_in,
      expires_at: session.expires_at,
      token_type: session.token_type,
      user: session.user as unknown as Record<string, unknown>,
    });
    if (ssrCookie) {
      headers.Cookie = ssrCookie;
    }
  }
  return headers;
}

/**
 * Calls Stylo's existing unmodified Next.js `/api/*` Route Handlers using the
 * authenticated mobile Supabase session.
 */
export async function mobileApiFetch<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    formData?: FormData;
  } = {}
): Promise<T> {
  if (isMobileDemoModeActive()) {
    return handleMobileDemoApi<T>(path, options);
  }

  const { apiBaseUrl } = getMobileEnv();
  if (!apiBaseUrl) {
    throw new Error(
      "EXPO_PUBLIC_API_BASE_URL is not configured. Add it to apps/mobile/.env."
    );
  }

  const authHeaders = await buildAuthHeaders();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...authHeaders,
  };

  let requestBody: BodyInit | undefined;
  if (options.formData) {
    requestBody = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(options.body);
  }

  const url = `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: requestBody,
    credentials: "omit",
  });

  const text = await response.text();
  let parsed: ApiEnvelope<T> | null = null;
  try {
    parsed = JSON.parse(text) as ApiEnvelope<T>;
  } catch {
    throw new Error(
      response.ok
        ? "Unexpected non-JSON response from Stylo backend."
        : `Backend error (${response.status}). Check EXPO_PUBLIC_API_BASE_URL.`
    );
  }

  if (!response.ok || !parsed.ok) {
    throw new Error(
      parsed.error ?? `Request failed with status ${response.status}.`
    );
  }

  return parsed.data as T;
}
