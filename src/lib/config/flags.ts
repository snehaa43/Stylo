import {
  isLocalDemoHostname,
  isLocalDevEnvironment,
  LOCAL_DEMO_UI_COOKIE,
} from "@/lib/auth/local-demo";

/**
 * Feature flag selecting mock data services vs real backend API services.
 * Controlled by NEXT_PUBLIC_USE_MOCKS ("true" | "false").
 *
 * Also enables mock demo data strictly in local development on localhost
 * when the user signs in via the localhost-only Demo Login button.
 */
export function isMockModeEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_USE_MOCKS?.trim().toLowerCase() === "true") {
    return true;
  }

  if (
    isLocalDevEnvironment() &&
    typeof window !== "undefined" &&
    isLocalDemoHostname(window.location.hostname) &&
    document.cookie
      .split(";")
      .some((part) => part.trim() === `${LOCAL_DEMO_UI_COOKIE}=1`)
  ) {
    return true;
  }

  return false;
}
