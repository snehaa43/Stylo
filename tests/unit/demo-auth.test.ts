// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const redirectMock = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
const revalidatePathMock = vi.fn();
const cookieStoreMock = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

vi.mock("next/cache", () => ({
  revalidatePath: (path: string) => revalidatePathMock(path),
}));

vi.mock("next/headers", () => ({
  cookies: async () => cookieStoreMock,
  headers: async () => new Headers({ host: "localhost:3000" }),
}));

import {
  DEMO_PROFILE_COOKIE,
  DEMO_SESSION_COOKIE,
  DEMO_SESSION_VALUE,
  isDemoModeEnabled,
} from "@/lib/auth/demo";
import { updateSession } from "@/lib/supabase/middleware";
import {
  signInWithDemoAction,
  signOutAction,
} from "@/features/authentication/actions";
import { updateProfileAction } from "@/features/profile/actions";

describe("Local MVP demo login mode", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.VERCEL_ENV;
    delete process.env.ENABLE_DEMO_LOGIN;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("is strictly disabled in production and enabled in local development", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDemoModeEnabled()).toBe(false);

    process.env.ENABLE_DEMO_LOGIN = "true";
    process.env.VERCEL_ENV = "production";
    expect(isDemoModeEnabled()).toBe(false);

    delete process.env.VERCEL_ENV;
    delete process.env.ENABLE_DEMO_LOGIN;
    vi.stubEnv("NODE_ENV", "development");
    expect(isDemoModeEnabled()).toBe(true);

    process.env.ENABLE_DEMO_LOGIN = "false";
    expect(isDemoModeEnabled()).toBe(false);

    vi.unstubAllEnvs();
  });

  it("blocks a forged demo session cookie in production middleware", async () => {
    vi.stubEnv("NODE_ENV", "production");

    const req = new NextRequest("http://localhost:3000/dashboard", {
      headers: {
        cookie: `${DEMO_SESSION_COOKIE}=${DEMO_SESSION_VALUE}`,
      },
    });
    const res = await updateSession(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fdashboard"
    );

    vi.unstubAllEnvs();
  });

  it("allows protected routes and redirects /login when demo session is active in dev", async () => {
    vi.stubEnv("NODE_ENV", "development");

    const dashboardReq = new NextRequest("http://localhost:3000/dashboard", {
      headers: {
        cookie: `${DEMO_SESSION_COOKIE}=${DEMO_SESSION_VALUE}`,
      },
    });
    const dashboardRes = await updateSession(dashboardReq);
    expect(dashboardRes.status).toBe(200);
    expect(dashboardRes.headers.get("location")).toBeNull();

    const loginReq = new NextRequest("http://localhost:3000/login", {
      headers: {
        cookie: `${DEMO_SESSION_COOKIE}=${DEMO_SESSION_VALUE}`,
      },
    });
    const loginRes = await updateSession(loginReq);
    expect(loginRes.status).toBe(307);
    expect(loginRes.headers.get("location")).toBe(
      "http://localhost:3000/dashboard"
    );

    vi.unstubAllEnvs();
  });

  it("sets an HTTP-only demo cookie on signInWithDemoAction and blocks when disabled", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const blocked = await signInWithDemoAction("/dashboard");
    expect(blocked.status).toBe("error");
    expect(cookieStoreMock.set).not.toHaveBeenCalled();

    vi.stubEnv("NODE_ENV", "development");
    await expect(signInWithDemoAction("/profile")).rejects.toThrow(
      "NEXT_REDIRECT:/profile"
    );
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      DEMO_SESSION_COOKIE,
      DEMO_SESSION_VALUE,
      expect.objectContaining({ httpOnly: true, sameSite: "lax" })
    );

    vi.unstubAllEnvs();
  });

  it("persists demo profile edits in cookie and clears cookies on logout", async () => {
    vi.stubEnv("NODE_ENV", "development");
    cookieStoreMock.get.mockImplementation((name: string) =>
      name === DEMO_SESSION_COOKIE ? { value: DEMO_SESSION_VALUE } : undefined
    );

    const res = await updateProfileAction({
      name: "Meera Kapoor",
      avatarUrl: "",
      budget: "7500",
    });

    expect(res.status).toBe("success");
    expect(res.profile?.name).toBe("Meera Kapoor");
    expect(res.profile?.budget).toBe(7500);
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      DEMO_PROFILE_COOKIE,
      expect.stringContaining("Meera Kapoor"),
      expect.objectContaining({ httpOnly: true })
    );
    expect(revalidatePathMock).toHaveBeenCalledWith("/profile");
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard");

    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(cookieStoreMock.delete).toHaveBeenCalledWith(DEMO_SESSION_COOKIE);
    expect(cookieStoreMock.delete).toHaveBeenCalledWith(DEMO_PROFILE_COOKIE);

    vi.unstubAllEnvs();
  });
});
