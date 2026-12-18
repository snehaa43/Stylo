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

const PROFILE_SELECT_COLUMNS =
  "id, name, age, city, gender, referral_source, avatar_url, budget, created_at, updated_at";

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

  const payload = normalizeProfileInput(parsed.data);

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

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        name: payload.name,
        age: payload.age,
        city: payload.city,
        gender: payload.gender,
        referral_source: payload.referral_source,
        avatar_url: payload.avatar_url,
        budget: payload.budget,
      },
      { onConflict: "id" }
    )
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      status: "error",
      message:
        "We could not save your profile right now. Make sure the latest database migration has been applied and try again.",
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

/**
 * Updates only the authenticated user's optional monthly clothing budget
 * without overwriting other personal profile fields (used during onboarding).
 */
export async function updateProfileBudgetAction(
  budgetInput: string
): Promise<ProfileActionResult> {
  const trimmed = budgetInput.trim();
  const parsedBudget =
    trimmed === "" ? null : Math.round(Number(trimmed) * 100) / 100;

  if (
    parsedBudget !== null &&
    (!Number.isFinite(parsedBudget) ||
      parsedBudget < 0 ||
      parsedBudget > 10_000_000)
  ) {
    return {
      status: "error",
      message: "Enter a valid non-negative budget amount.",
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
      message: "You must be signed in to update your budget.",
    };
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        budget: parsedBudget,
      },
      { onConflict: "id" }
    )
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      status: "error",
      message: "We could not save your budget right now. Please try again.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Your clothing budget has been saved.",
    profile: data,
  };
}
