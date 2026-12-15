import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePathMock = vi.fn();
const cookieStoreMock = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};
const getUserMock = vi.fn();
const singleMock = vi.fn();
const selectMock = vi.fn(() => ({ single: singleMock }));
const upsertMock = vi.fn(() => ({ select: selectMock }));
const fromMock = vi.fn(() => ({ upsert: upsertMock }));

vi.mock("next/cache", () => ({
  revalidatePath: (path: string) => revalidatePathMock(path),
}));

vi.mock("next/headers", () => ({
  cookies: async () => cookieStoreMock,
}));

vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: getUserMock },
    from: fromMock,
  }),
}));

import { updateProfileAction } from "@/features/profile/actions";

describe("Profile server action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests", async () => {
    getUserMock.mockResolvedValue({ data: { user: null }, error: null });

    const res = await updateProfileAction({
      name: "Aanya Sharma",
      avatarUrl: "",
      budget: "3000",
    });

    expect(res.status).toBe("error");
    expect(fromMock).not.toHaveBeenCalled();
  });

  it("always derives profile id from the authenticated server session", async () => {
    getUserMock.mockResolvedValue({
      data: { user: { id: "server-verified-user-id" } },
      error: null,
    });
    singleMock.mockResolvedValue({
      data: {
        id: "server-verified-user-id",
        name: "Aanya Sharma",
        avatar_url: "https://example.com/aanya.png",
        budget: 5000,
        created_at: "2026-12-15T00:00:00Z",
        updated_at: "2026-12-15T00:00:00Z",
      },
      error: null,
    });

    const res = await updateProfileAction({
      name: "Aanya Sharma",
      avatarUrl: "https://example.com/aanya.png",
      budget: "5000",
    });

    expect(fromMock).toHaveBeenCalledWith("profiles");
    expect(upsertMock).toHaveBeenCalledWith(
      {
        id: "server-verified-user-id",
        name: "Aanya Sharma",
        avatar_url: "https://example.com/aanya.png",
        budget: 5000,
      },
      { onConflict: "id" }
    );
    expect(revalidatePathMock).toHaveBeenCalledWith("/profile");
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard");
    expect(res.status).toBe("success");
    expect(res.profile?.id).toBe("server-verified-user-id");
  });
});
