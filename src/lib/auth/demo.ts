import type { User } from "@supabase/supabase-js";
import { z } from "zod";
import type { Profile } from "@/types/database";
import {
  DEMO_PROFILE_COOKIE,
  DEMO_SESSION_COOKIE,
  DEMO_SESSION_VALUE,
  isDemoModeEnabled,
  isDemoSessionCookieValid,
} from "./demo-session";

export {
  DEMO_PROFILE_COOKIE,
  DEMO_SESSION_COOKIE,
  DEMO_SESSION_VALUE,
  isDemoModeEnabled,
  isDemoSessionCookieValid,
};

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_USER_EMAIL = "demo@stylo.local";

const DEMO_CREATED_AT = "2026-12-15T00:00:00.000Z";

const demoProfileCookieSchema = z.object({
  name: z.string().min(1).max(80),
  avatar_url: z.string().max(500).nullable(),
  budget: z.number().min(0).max(10_000_000).nullable(),
  updated_at: z.string(),
});

export function createDemoUser(): User {
  return {
    id: DEMO_USER_ID,
    aud: "authenticated",
    role: "authenticated",
    email: DEMO_USER_EMAIL,
    email_confirmed_at: DEMO_CREATED_AT,
    created_at: DEMO_CREATED_AT,
    updated_at: DEMO_CREATED_AT,
    app_metadata: {
      provider: "demo",
      providers: ["demo"],
    },
    user_metadata: {
      full_name: "Aanya Sharma (Demo)",
    },
  } as User;
}

export function getDefaultDemoProfile(): Profile {
  return {
    id: DEMO_USER_ID,
    name: "Aanya Sharma (Demo)",
    avatar_url: null,
    budget: 5000,
    created_at: DEMO_CREATED_AT,
    updated_at: DEMO_CREATED_AT,
  };
}

export function parseDemoProfileCookie(rawValue: string | undefined): Profile {
  if (!rawValue) {
    return getDefaultDemoProfile();
  }

  try {
    const parsedJson: unknown = JSON.parse(rawValue);
    const parsed = demoProfileCookieSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return getDefaultDemoProfile();
    }

    return {
      id: DEMO_USER_ID,
      name: parsed.data.name,
      avatar_url: parsed.data.avatar_url,
      budget: parsed.data.budget,
      created_at: DEMO_CREATED_AT,
      updated_at: parsed.data.updated_at,
    };
  } catch {
    return getDefaultDemoProfile();
  }
}

export function serializeDemoProfileCookie(
  payload: Pick<Profile, "name" | "avatar_url" | "budget">
): string {
  return JSON.stringify({
    name: payload.name ?? "Aanya Sharma (Demo)",
    avatar_url: payload.avatar_url,
    budget: payload.budget,
    updated_at: new Date().toISOString(),
  });
}

export function getDemoCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.VERCEL === "1",
    path: "/",
    maxAge: 60 * 60 * 24,
  };
}
