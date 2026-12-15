import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  createDemoUser,
  DEMO_PROFILE_COOKIE,
  DEMO_SESSION_COOKIE,
  isDemoSessionCookieValid,
  parseDemoProfileCookie,
} from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Profile } from "@/types/database";

export interface UserWithProfile {
  user: User;
  profile: Profile | null;
  isDemo: boolean;
}

/**
 * Loads the verified authenticated user and their own row from `public.profiles`.
 * Identity is always derived server-side via `supabase.auth.getUser()` (or the
 * local HTTP-only demo session cookie when demo mode is enabled in dev).
 */
export async function getCurrentUserProfile(): Promise<UserWithProfile | null> {
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (isDemoSessionCookieValid(demoCookie)) {
    const profileCookie = cookieStore.get(DEMO_PROFILE_COOKIE)?.value;
    return {
      user: createDemoUser(),
      profile: parseDemoProfileCookie(profileCookie),
      isDemo: true,
    };
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, avatar_url, budget, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    profile: profile ?? null,
    isDemo: false,
  };
}

export function getDisplayName(
  profile: Pick<Profile, "name"> | null,
  user: Pick<User, "email" | "user_metadata">
): string {
  const profileName = profile?.name?.trim();
  if (profileName) return profileName;

  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name.trim()
        : "";
  if (metaName) return metaName;

  if (user.email) {
    const localPart = user.email.split("@")[0]?.trim();
    if (localPart) return localPart;
  }

  return "there";
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}
