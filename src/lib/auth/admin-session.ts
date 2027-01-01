import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "stylo_admin_session";
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

// In-memory brute-force throttle per IP for admin login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export interface AdminConfig {
  username: string;
  password: string;
  sessionSecret: string;
}

export interface AdminSession {
  username: string;
  issuedAt: number;
  expiresAt: number;
}

/**
 * Reads the single-owner admin credentials strictly from server-side env vars.
 * Never falls back to hardcoded defaults — fails closed if any value is unset.
 */
export function getAdminConfig(): AdminConfig | null {
  const username = process.env.ADMIN_USERNAME?.trim() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";

  if (!username || !password || sessionSecret.length < 16) {
    return null;
  }

  return { username, password, sessionSecret };
}

export function isAdminConfigured(): boolean {
  return getAdminConfig() !== null;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqualString(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

/**
 * Verifies submitted credentials against the single configured owner credential
 * using constant-time comparison so neither username nor password length leaks.
 */
export function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string
): { valid: boolean; configured: boolean } {
  const config = getAdminConfig();
  if (!config) {
    return { valid: false, configured: false };
  }

  const normalizedUser = usernameInput.trim();
  const userMatch = safeEqualString(normalizedUser, config.username);
  const passMatch = safeEqualString(passwordInput, config.password);
  return { valid: userMatch && passMatch, configured: true };
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");
}

export function createAdminSessionToken(
  username: string,
  secret: string,
  nowMs: number = Date.now()
): string {
  const issuedAt = Math.floor(nowMs / 1000);
  const expiresAt = issuedAt + SESSION_TTL_SECONDS;
  const payload: AdminSession = { username, issuedAt, expiresAt };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now()
): AdminSession | null {
  if (!token) return null;
  const config = getAdminConfig();
  if (!config) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded, config.sessionSecret);
  if (!safeEqualString(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<AdminSession>;

    if (
      typeof parsed.username !== "string" ||
      typeof parsed.issuedAt !== "number" ||
      typeof parsed.expiresAt !== "number"
    ) {
      return null;
    }

    // Ensure the session still belongs to the exact single configured admin
    if (!safeEqualString(parsed.username, config.username)) {
      return null;
    }

    const nowSec = Math.floor(nowMs / 1000);
    if (nowSec >= parsed.expiresAt) {
      return null;
    }

    return {
      username: parsed.username,
      issuedAt: parsed.issuedAt,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export async function setAdminSessionCookie(username: string): Promise<void> {
  const config = getAdminConfig();
  if (!config) {
    throw new Error("Admin credentials are not configured.");
  }
  const token = createAdminSessionToken(username, config.sessionSecret);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function checkAdminLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const key = ip || "unknown";
  const now = Date.now();
  const current = loginAttempts.get(key);

  if (!current || now >= current.resetAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedAdminLogin(ip: string): void {
  const key = ip || "unknown";
  const now = Date.now();
  if (loginAttempts.size > 500) {
    loginAttempts.clear();
  }
  const current = loginAttempts.get(key);
  if (!current || now >= current.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    loginAttempts.set(key, { count: current.count + 1, resetAt: current.resetAt });
  }
}

export function clearFailedAdminLogins(ip: string): void {
  loginAttempts.delete(ip || "unknown");
}
