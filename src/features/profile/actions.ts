"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  normalizeProfileInput,
  profileFormSchema,
  type ProfileFormInput,
} from "@/lib/validations/profile";
import type { Profile } from "@/types/database";

export interface ProfileActionResult {
  status: "success" | "error";
  message: string;
  profile?: Profile;
}

/**
 * Updates the authenticated user's profile row in `public.profiles`.
 * Never accepts or trusts a user ID from client input; always derives `id`
 * from `supabase.auth.getUser()` on the server (PRD §6.5, §12.1).
 */
export async function updateProfileAction(
  input: ProfileFormInput
): Promise<ProfileActionResult> {
  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Please check your profile details.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Database connection is not configured. Set Supabase environment variables first.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message: "You must be signed in to update your profile.",
    };
  }

  const payload = normalizeProfileInput(parsed.data);

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        name: payload.name,
        avatar_url: payload.avatar_url,
        budget: payload.budget,
      },
      { onConflict: "id" }
    )
    .select("id, name, avatar_url, budget, created_at, updated_at")
    .single();

  if (error || !data) {
    return {
      status: "error",
      message: "We could not save your profile right now. Please try again.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Your profile has been saved.",
    profile: data,
  };
}
