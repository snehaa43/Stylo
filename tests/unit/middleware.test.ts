// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getUserMock = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: getUserMock,
    },
  })),
}));

import { updateSession } from "@/lib/supabase/middleware";

describe("Route protection middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  it("redirects unauthenticated users from protected dashboard routes to /login", async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });

    for (const path of ["/dashboard", "/profile", "/settings"]) {
      const req = new NextRequest(`http://localhost:3000${path}`);
      const res = await updateSession(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(
        `http://localhost:3000/login?next=${encodeURIComponent(path)}`
      );
    }
  });

  it("allows authenticated users onto protected routes", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    const req = new NextRequest("http://localhost:3000/dashboard");
    const res = await updateSession(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("redirects authenticated users away from /login and /signup to /dashboard", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    for (const path of ["/login", "/signup"]) {
      const req = new NextRequest(`http://localhost:3000${path}`);
      const res = await updateSession(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(
        "http://localhost:3000/dashboard"
      );
    }
  });

  it("allows authenticated users on /reset-password so recovery sessions work", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    const req = new NextRequest("http://localhost:3000/reset-password");
    const res = await updateSession(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("fails closed on protected routes when Supabase env vars are missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const req = new NextRequest("http://localhost:3000/dashboard");
    const res = await updateSession(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fdashboard"
    );
  });
});
