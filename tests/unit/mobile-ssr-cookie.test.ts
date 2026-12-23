// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  buildSupabaseSsrCookieHeader,
  encodeBase64Url,
  extractSupabaseProjectRef,
} from "../../packages/shared/src/supabaseCookie";

describe("@stylo/shared Supabase SSR cookie bridge for React Native", () => {
  it("extracts project ref from Supabase project URL", () => {
    expect(
      extractSupabaseProjectRef("https://abcdefghijkl.supabase.co")
    ).toBe("abcdefghijkl");
    expect(extractSupabaseProjectRef("not-a-url")).toBeNull();
  });

  it("encodes compact session into base64url @supabase/ssr cookie format", () => {
    const cookie = buildSupabaseSsrCookieHeader(
      "https://myprojectref.supabase.co",
      {
        access_token: "access-jwt-123",
        refresh_token: "refresh-token-456",
        token_type: "bearer",
        expires_in: 3600,
      }
    );

    expect(cookie).toBeTruthy();
    expect(cookie!.startsWith("sb-myprojectref-auth-token=base64-")).toBe(true);

    const encodedPart = cookie!.split("=base64-")[1]!;
    const decoded = JSON.parse(
      Buffer.from(encodedPart, "base64url").toString("utf8")
    ) as { access_token: string; refresh_token: string };
    expect(decoded.access_token).toBe("access-jwt-123");
    expect(decoded.refresh_token).toBe("refresh-token-456");
  });

  it("chunks large sessions (>3000 chars) into indexed cookies (.0, .1)", () => {
    const longToken = "a".repeat(3200);
    const cookie = buildSupabaseSsrCookieHeader(
      "https://myprojectref.supabase.co",
      {
        access_token: longToken,
        refresh_token: "refresh-xyz",
      }
    );

    expect(cookie).toBeTruthy();
    const parts = cookie!.split("; ");
    expect(parts.length).toBeGreaterThanOrEqual(2);
    expect(parts[0]!.startsWith("sb-myprojectref-auth-token.0=base64-")).toBe(
      true
    );
    expect(parts[1]!.startsWith("sb-myprojectref-auth-token.1=")).toBe(true);

    const reassembled = parts.map((p) => p.split("=")[1]).join("");
    const decoded = JSON.parse(
      Buffer.from(reassembled.replace(/^base64-/, ""), "base64url").toString(
        "utf8"
      )
    ) as { access_token: string };
    expect(decoded.access_token).toBe(longToken);
  });

  it("encodes UTF-8 strings identically to Node Buffer base64url", () => {
    const sample = '{"name":"Sneha ✨ — Stylo"}';
    expect(encodeBase64Url(sample)).toBe(
      Buffer.from(sample, "utf8").toString("base64url")
    );
  });
});
