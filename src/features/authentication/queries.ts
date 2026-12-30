import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  isLocalDevEnvironment,
  LOCAL_DEMO_COOKIE,
  LOCAL_DEMO_USER,
} from "@/lib/auth/local-demo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Returns the verified authenticated user for the current request, or null.
 * Always validates against Supabase Auth via getUser().
 */
export async function getAuthenticatedUser(): Promise<User | null> {
  if (isLocalDevEnvironment()) {
    const cookieStore = await cookies();
    if (cookieStore.get(LOCAL_DEMO_COOKIE)?.value === "1") {
      return LOCAL_DEMO_USER;
    }
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}
