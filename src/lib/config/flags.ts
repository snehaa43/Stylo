/**
 * Feature flag selecting mock data services vs real backend API services.
 * Controlled by NEXT_PUBLIC_USE_MOCKS ("true" | "false").
 *
 * Stage B default: false (real Supabase, Gemini, and Weather services via
 * Next.js Route Handlers). Set NEXT_PUBLIC_USE_MOCKS=true for offline/mock
 * UI demos or mock-mode E2E tests.
 */
export function isMockModeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCKS?.trim().toLowerCase() === "true";
}
