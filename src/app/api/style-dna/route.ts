import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { mapSignalRow, mapStyleProfileRow } from "@/lib/api/mappers";
import {
  styleDnaSchema,
  stylePreferenceSignalSchema,
} from "@/lib/validations/style-dna";

function buildPlainLanguageSummary(input: {
  preferredStyles: string[];
  preferredColors: string[];
  preferredFits: string[];
}): string {
  if (
    input.preferredStyles.length === 0 &&
    input.preferredColors.length === 0
  ) {
    return "Your Style DNA is currently open. Add preferred styles, colors, or comfort choices to personalize future recommendations.";
  }
  const styles = input.preferredStyles
    .slice(0, 3)
    .map((s) => s.replaceAll("_", " "))
    .join(", ");
  const colors = input.preferredColors
    .slice(0, 3)
    .map((c) => c.replaceAll("_", " "))
    .join(", ");
  const fits = input.preferredFits
    .slice(0, 2)
    .map((f) => f.replaceAll("_", " "))
    .join(" and ");

  return `You lean toward ${styles || "versatile"} styles in ${colors || "balanced neutral"} palettes${fits ? `, preferring ${fits} fits` : ""}.`;
}

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const [{ data: profileRow }, { data: signalRows }] = await Promise.all([
    supabase
      .from("style_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("style_preferences")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return jsonOk({
    profile: mapStyleProfileRow(profileRow ?? null, user.id),
    signals: (signalRows ?? []).map(mapSignalRow),
  });
}

async function upsertStyleDna(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  // Optional signal recording when payload matches stylePreferenceSignalSchema
  if (
    body &&
    typeof body === "object" &&
    "preferenceType" in body &&
    "preferenceValue" in body
  ) {
    const parsedSignal = stylePreferenceSignalSchema.safeParse(body);
    if (!parsedSignal.success) {
      return jsonError(
        parsedSignal.error.issues[0]?.message ?? "Invalid preference signal.",
        400
      );
    }

    const { data, error } = await supabase
      .from("style_preferences")
      .insert({
        user_id: user.id,
        preference_type: parsedSignal.data.preferenceType,
        preference_value: parsedSignal.data.preferenceValue,
        sentiment: parsedSignal.data.sentiment,
        source: parsedSignal.data.source,
      })
      .select("*")
      .single();

    if (error || !data) {
      return jsonError("Could not record preference signal.", 500);
    }
    return jsonOk({ signal: mapSignalRow(data) }, 201);
  }

  const parsed = styleDnaSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid Style DNA payload.",
      400
    );
  }

  const summary =
    parsed.data.summary !== undefined
      ? parsed.data.summary
      : buildPlainLanguageSummary(parsed.data);

  const { data: savedRow, error } = await supabase
    .from("style_profiles")
    .upsert(
      {
        user_id: user.id,
        preferred_styles: parsed.data.preferredStyles,
        preferred_colors: parsed.data.preferredColors,
        preferred_fits: parsed.data.preferredFits,
        disliked_styles: parsed.data.dislikedStyles,
        comfort_preferences: parsed.data.comfortPreferences,
        summary,
        onboarding_completed: parsed.data.onboardingCompleted ?? true,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (error || !savedRow) {
    return jsonError("Could not save Style DNA.", 500);
  }

  if (parsed.data.preferredStyles.length > 0) {
    await supabase.from("style_preferences").insert({
      user_id: user.id,
      preference_type: "style",
      preference_value: parsed.data.preferredStyles.join(", "),
      sentiment: "like",
      source: parsed.data.onboardingCompleted ? "onboarding" : "manual",
    });
  }

  const { data: signalRows } = await supabase
    .from("style_preferences")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  return jsonOk({
    profile: mapStyleProfileRow(savedRow, user.id),
    signals: (signalRows ?? []).map(mapSignalRow),
  });
}

export async function POST(request: NextRequest) {
  return upsertStyleDna(request);
}

export async function PATCH(request: NextRequest) {
  return upsertStyleDna(request);
}
