// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const exchangeCodeForSessionMock = vi.fn();

vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: exchangeCodeForSessionMock,
    },
  }),
}));

import { GET } from "@/app/(auth)/auth/callback/route";

describe("OAuth & auth callback route handler (/auth/callback)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to /login with oauth_error when provider returns an error param", async () => {
    const req = new NextRequest(
      "http://localhost:3000/auth/callback?error=access_denied&error_description=User+denied"
    );
    const res = await GET(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?error=oauth_error"
    );
    expect(exchangeCodeForSessionMock).not.toHaveBeenCalled();
  });

  it("redirects to /login with missing_code when code parameter is absent", async () => {
    const req = new NextRequest("http://localhost:3000/auth/callback");
    const res = await GET(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?error=missing_code"
    );
    expect(exchangeCodeForSessionMock).not.toHaveBeenCalled();
  });

  it("redirects to /login with auth_callback_failed when code exchange fails", async () => {
    exchangeCodeForSessionMock.mockResolvedValue({
      error: { message: "invalid_grant" },
    });

    const req = new NextRequest(
      "http://localhost:3000/auth/callback?code=bad-code"
    );
    const res = await GET(req);

    expect(exchangeCodeForSessionMock).toHaveBeenCalledWith("bad-code");
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?error=auth_callback_failed"
    );
  });

  it("exchanges a valid code and honors safe internal next paths", async () => {
    exchangeCodeForSessionMock.mockResolvedValue({ error: null });

    const req = new NextRequest(
      "http://localhost:3000/auth/callback?code=valid-code&next=/reset-password"
    );
    const res = await GET(req);

    expect(exchangeCodeForSessionMock).toHaveBeenCalledWith("valid-code");
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/reset-password"
    );
  });

  it("blocks open-redirect next targets after valid code exchange", async () => {
    exchangeCodeForSessionMock.mockResolvedValue({ error: null });

    const req = new NextRequest(
      "http://localhost:3000/auth/callback?code=valid-code&next=//evil.example/steal"
    );
    const res = await GET(req);

    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/dashboard"
    );
  });
});
