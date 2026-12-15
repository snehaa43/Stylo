import { beforeEach, describe, expect, it, vi } from "vitest";

const redirectMock = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
const headersMock = vi.fn(async () => new Headers({ host: "localhost:3000" }));
const cookieStoreMock = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};
const supabaseAuthMock = {
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signInWithOAuth: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
};

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

vi.mock("next/headers", () => ({
  headers: () => headersMock(),
  cookies: async () => cookieStoreMock,
}));

vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: supabaseAuthMock,
  }),
}));

import {
  requestPasswordResetAction,
  signInAction,
  signInWithGoogleAction,
  signOutAction,
  signUpAction,
  updatePasswordAction,
} from "@/features/authentication/actions";

describe("Authentication server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("signs up a user and requests email verification when no session is returned", async () => {
    supabaseAuthMock.signUp.mockResolvedValue({
      data: {
        user: { id: "user-1", identities: [{ id: "id-1" }] },
        session: null,
      },
      error: null,
    });

    const res = await signUpAction({
      name: "Aanya Sharma",
      email: "aanya@example.com",
      password: "Password123",
      confirmPassword: "Password123",
    });

    expect(supabaseAuthMock.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "aanya@example.com",
        password: "Password123",
        options: expect.objectContaining({
          data: { full_name: "Aanya Sharma" },
        }),
      })
    );
    expect(res.status).toBe("verify_email");
  });

  it("redirects to /dashboard when signup immediately creates a session", async () => {
    supabaseAuthMock.signUp.mockResolvedValue({
      data: {
        user: { id: "user-1", identities: [{ id: "id-1" }] },
        session: { access_token: "token" },
      },
      error: null,
    });

    await expect(
      signUpAction({
        name: "Aanya Sharma",
        email: "aanya@example.com",
        password: "Password123",
        confirmPassword: "Password123",
      })
    ).rejects.toThrow("NEXT_REDIRECT:/dashboard");
  });

  it("signs in with email/password and redirects to sanitized next path", async () => {
    supabaseAuthMock.signInWithPassword.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });

    await expect(
      signInAction(
        { email: "aanya@example.com", password: "Password123" },
        "/profile"
      )
    ).rejects.toThrow("NEXT_REDIRECT:/profile");
  });

  it("blocks open-redirect next paths on login", async () => {
    supabaseAuthMock.signInWithPassword.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });

    await expect(
      signInAction(
        { email: "aanya@example.com", password: "Password123" },
        "https://evil.example"
      )
    ).rejects.toThrow("NEXT_REDIRECT:/dashboard");
  });

  it("returns a safe, non-sensitive error message on invalid login credentials", async () => {
    supabaseAuthMock.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: {
        code: "invalid_credentials",
        message: "Invalid login credentials",
      },
    });

    const res = await signInAction({
      email: "aanya@example.com",
      password: "WrongPassword1",
    });

    expect(res.status).toBe("error");
    expect(res.message).toContain("Incorrect email or password");
  });

  it("initiates Google OAuth with /auth/callback redirect", async () => {
    supabaseAuthMock.signInWithOAuth.mockResolvedValue({
      data: { url: "https://accounts.google.com/o/oauth2/auth" },
      error: null,
    });

    await expect(signInWithGoogleAction("/dashboard")).rejects.toThrow(
      "NEXT_REDIRECT:https://accounts.google.com/o/oauth2/auth"
    );
    expect(supabaseAuthMock.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo:
          "http://localhost:3000/auth/callback?next=%2Fdashboard",
      },
    });
  });

  it("invalidates session on logout and redirects to /login", async () => {
    supabaseAuthMock.signOut.mockResolvedValue({ error: null });

    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(supabaseAuthMock.signOut).toHaveBeenCalledTimes(1);
  });

  it("starts password reset flow without enumerating accounts", async () => {
    supabaseAuthMock.resetPasswordForEmail.mockResolvedValue({
      data: {},
      error: null,
    });

    const res = await requestPasswordResetAction({
      email: "aanya@example.com",
    });

    expect(supabaseAuthMock.resetPasswordForEmail).toHaveBeenCalledWith(
      "aanya@example.com",
      {
        redirectTo: "http://localhost:3000/auth/callback?next=/reset-password",
      }
    );
    expect(res.status).toBe("success");
    expect(res.message).toContain("If an account exists");
  });

  it("rejects password updates when no verified user session exists", async () => {
    supabaseAuthMock.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const res = await updatePasswordAction({
      password: "NewPassword123",
      confirmPassword: "NewPassword123",
    });

    expect(res.status).toBe("error");
    expect(supabaseAuthMock.updateUser).not.toHaveBeenCalled();
  });
});
