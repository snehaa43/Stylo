import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  isLocalDevEnvironment,
  LOCAL_DEMO_COOKIE,
  LOCAL_DEMO_PROFILE,
  LOCAL_DEMO_USER,
} from "@/lib/auth/local-demo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Profile } from "@/types/database";

export interface UserWithProfile {
  user: User;
  profile: Profile | null;
}

const PROFILE_SELECT_COLUMNS =
  "id, name, age, city, gender, referral_source, avatar_url, budget, created_at, updated_at";

/**
 * Loads the verified authenticated user and their own row from `public.profiles`.
 * Deduplicated per-request via `React.cache()` so `(dashboard)/layout.tsx` and
 * nested pages never pay duplicate Supabase Auth + DB round-trips.
 */
export const getCurrentUserProfile = cache(
  async (): Promise<UserWithProfile | null> => {
    if (isLocalDevEnvironment()) {
      const cookieStore = await cookies();
      if (cookieStore.get(LOCAL_DEMO_COOKIE)?.value === "1") {
        return {
          user: LOCAL_DEMO_USER,
          profile: LOCAL_DEMO_PROFILE,
        };
      }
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
      .select(PROFILE_SELECT_COLUMNS)
      .eq("id", user.id)
      .maybeSingle();

    return {
      user,
      profile: profile ?? null,
    };
  }
);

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
