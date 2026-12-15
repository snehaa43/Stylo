/**
 * Edge-runtime-safe constants and feature flag checks for local MVP demo mode.
 * Kept dependency-free so `src/middleware.ts` never pulls Node/eval libraries
 * into the Next.js Edge Runtime bundle.
 */
export const DEMO_SESSION_COOKIE = "stylo_demo_session";
export const DEMO_PROFILE_COOKIE = "stylo_demo_profile";
export const DEMO_SESSION_VALUE = "active";

/**
 * Local demo login is enabled in local development (`npm run dev`) so the MVP UI
 * can be previewed without configuring Supabase, and is strictly disabled in
 * production builds/deployments.
 */
export function isDemoModeEnabled(): boolean {
  if (process.env.VERCEL_ENV === "production") {
    return false;
  }
  if (process.env.ENABLE_DEMO_LOGIN === "false") {
    return false;
  }
  if (process.env.ENABLE_DEMO_LOGIN === "true") {
    return true;
  }
  return process.env.NODE_ENV !== "production";
}

export function isDemoSessionCookieValid(
  cookieValue: string | undefined
): boolean {
  return isDemoModeEnabled() && cookieValue === DEMO_SESSION_VALUE;
}
