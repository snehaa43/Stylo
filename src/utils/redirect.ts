/**
 * Validates and normalizes an internal post-auth redirect path.
 * Rejects protocol-relative URLs (//evil.com), absolute URLs, and control chars
 * to prevent open-redirect vulnerabilities.
 */
export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /[\r\n]/.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}
