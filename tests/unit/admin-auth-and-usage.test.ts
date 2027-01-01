import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  checkAdminLoginRateLimit,
  clearFailedAdminLogins,
  createAdminSessionToken,
  recordFailedAdminLogin,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from "@/lib/auth/admin-session";
import { estimateGeminiCostUsd } from "@/lib/usage/tracker";

const ORIGINAL_ENV = {
  ADMIN_USERNAME: process.env.ADMIN_USERNAME,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
};

describe("Single-Owner Admin Authentication", () => {
  beforeEach(() => {
    process.env.ADMIN_USERNAME = "owner@stylo.internal";
    process.env.ADMIN_PASSWORD = "SuperStrongOwnerPassword!2027";
    process.env.ADMIN_SESSION_SECRET =
      "0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  afterEach(() => {
    process.env.ADMIN_USERNAME = ORIGINAL_ENV.ADMIN_USERNAME;
    process.env.ADMIN_PASSWORD = ORIGINAL_ENV.ADMIN_PASSWORD;
    process.env.ADMIN_SESSION_SECRET = ORIGINAL_ENV.ADMIN_SESSION_SECRET;
    clearFailedAdminLogins("test-ip-1");
  });

  it("fails closed when admin env vars are missing", () => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_SESSION_SECRET;

    const result = verifyAdminCredentials("admin", "admin");
    expect(result).toEqual({ valid: false, configured: false });
  });

  it("accepts only the single configured owner credential", () => {
    expect(
      verifyAdminCredentials(
        "owner@stylo.internal",
        "SuperStrongOwnerPassword!2027"
      )
    ).toEqual({ valid: true, configured: true });

    expect(
      verifyAdminCredentials("owner@stylo.internal", "WrongPassword")
    ).toEqual({ valid: false, configured: true });

    expect(
      verifyAdminCredentials(
        "someone-else@stylo.internal",
        "SuperStrongOwnerPassword!2027"
      )
    ).toEqual({ valid: false, configured: true });
  });

  it("signs, verifies, and rejects tampered or expired session tokens", () => {
    const now = 1_700_000_000_000;
    const token = createAdminSessionToken(
      "owner@stylo.internal",
      process.env.ADMIN_SESSION_SECRET!,
      now
    );

    const valid = verifyAdminSessionToken(token, now + 60_000);
    expect(valid?.username).toBe("owner@stylo.internal");

    // Tampered signature must fail
    const [payload, sig] = token.split(".");
    const tampered = `${payload}.${sig?.slice(0, -1)}X`;
    expect(verifyAdminSessionToken(tampered, now + 60_000)).toBeNull();

    // Expired token (> 12 hours) must fail
    expect(
      verifyAdminSessionToken(token, now + 13 * 60 * 60 * 1000)
    ).toBeNull();

    // Rotating ADMIN_USERNAME invalidates older sessions
    process.env.ADMIN_USERNAME = "new-owner@stylo.internal";
    expect(verifyAdminSessionToken(token, now + 60_000)).toBeNull();
  });

  it("throttles repeated failed login attempts by IP", () => {
    for (let i = 0; i < 5; i++) {
      expect(checkAdminLoginRateLimit("test-ip-1").allowed).toBe(true);
      recordFailedAdminLogin("test-ip-1");
    }
    const blocked = checkAdminLoginRateLimit("test-ip-1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    clearFailedAdminLogins("test-ip-1");
    expect(checkAdminLoginRateLimit("test-ip-1").allowed).toBe(true);
  });
});

describe("Gemini Usage Cost Estimation", () => {
  it("estimates USD cost proportionally from prompt and output tokens", () => {
    expect(estimateGeminiCostUsd(0, 0)).toBe(0);
    expect(estimateGeminiCostUsd(1_000_000, 0)).toBe(0.3);
    expect(estimateGeminiCostUsd(0, 1_000_000)).toBe(2.5);
    expect(estimateGeminiCostUsd(100_000, 50_000)).toBe(0.155);
  });
});
