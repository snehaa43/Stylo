/**
 * Feature flag selecting mock data services vs real backend API services.
 * Controlled by NEXT_PUBLIC_USE_MOCKS ("true" | "false").
 *
 * Stage A default: true (unless explicitly "false") so the complete UI runs
 * click-through without backend credentials. Stage B switches default to false.
 */
export function isMockModeEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_USE_MOCKS?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return true;
}
