import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  createDemoUser,
  DEMO_SESSION_COOKIE,
  isDemoSessionCookieValid,
} from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Returns the verified authenticated user for the current request, or null.
 * In local demo mode (strictly disabled in production), honors the HTTP-only
 * demo session cookie so the MVP UI can be previewed without Supabase.
 * Otherwise validates against Supabase Auth via getUser().
 */
export async function getAuthenticatedUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (isDemoSessionCookieValid(demoCookie)) {
    return createDemoUser();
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
