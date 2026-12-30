import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";

export const LOCAL_DEMO_COOKIE = "stylo_local_demo";
export const LOCAL_DEMO_UI_COOKIE = "stylo_local_demo_ui";
export const LOCAL_DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

/**
 * Strictly true ONLY in local Next.js development (`next dev`).
 * Always false in production builds and test runs.
 */
export function isLocalDevEnvironment(): boolean {
  return process.env.NODE_ENV === "development";
}

export function isLocalDemoHostname(hostname: string | null | undefined): boolean {
  if (!hostname) return false;
  const clean = hostname.split(":")[0]?.toLowerCase().trim() ?? "";
  return clean === "localhost" || clean === "127.0.0.1";
}

export const LOCAL_DEMO_USER: User = {
  id: LOCAL_DEMO_USER_ID,
  app_metadata: { provider: "demo", providers: ["demo"] },
  user_metadata: { full_name: "Aanya Sharma" },
  aud: "authenticated",
  confirmation_sent_at: undefined,
  recovery_sent_at: undefined,
  email_change_sent_at: undefined,
  new_email: undefined,
  new_phone: undefined,
  invited_at: undefined,
  action_link: undefined,
  email: "demo@stylo.local",
  phone: "",
  created_at: "2026-12-01T00:00:00.000Z",
  confirmed_at: "2026-12-01T00:00:00.000Z",
  email_confirmed_at: "2026-12-01T00:00:00.000Z",
  phone_confirmed_at: undefined,
  last_sign_in_at: "2026-12-30T00:00:00.000Z",
  role: "authenticated",
  updated_at: "2026-12-30T00:00:00.000Z",
  identities: [],
  is_anonymous: false,
  factors: [],
};

export const LOCAL_DEMO_PROFILE: Profile = {
  id: LOCAL_DEMO_USER_ID,
  name: "Aanya Sharma",
  age: 23,
  city: "Mumbai",
  gender: "female",
  referral_source: "instagram",
  avatar_url: null,
  budget: 8000,
  created_at: "2026-12-01T00:00:00.000Z",
  updated_at: "2026-12-30T00:00:00.000Z",
};
