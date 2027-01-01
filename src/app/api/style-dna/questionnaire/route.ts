import type { NextRequest } from "next/server";
import {
  deriveStyleProfileFieldsFromQuestionnaire,
} from "@/features/style-dna/questionnaire-data";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapSignalRow, mapStyleProfileRow } from "@/lib/api/mappers";
import { analyzeStyleDnaQuestionnaireWithGemini } from "@/lib/gemini/service";
import { styleDnaQuestionnairePayloadSchema } from "@/lib/validations/style-dna";
import type { Json } from "@/types/database";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "ai", 15, 60_000);
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = styleDnaQuestionnairePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ??
        "Please answer all 10 questionnaire items using valid option IDs.",
      400
    );
  }

  const payload = parsed.data;
  const analysis = await analyzeStyleDnaQuestionnaireWithGemini(
    payload,
    user.id
  );
  const derived = deriveStyleProfileFieldsFromQuestionnaire(payload.responses);

  const { data: existingProfile } = await supabase
    .from("style_profiles")
    .select("disliked_styles")
    .eq("user_id", user.id)
    .maybeSingle();

  const baseRecord = {
    user_id: user.id,
    preferred_styles: derived.preferredStyles,
    preferred_colors: derived.preferredColors,
    preferred_fits: derived.preferredFits,
    disliked_styles: existingProfile?.disliked_styles ?? [],
    comfort_preferences: derived.comfortPreferences,
    summary: analysis.overallSummary,
    onboarding_completed: true,
  };

  // Persist structured questionnaire_responses and questionnaire_analysis on
  // style_profiles. If migration 20261221000001 has not been applied yet on
  // the remote DB, fall back cleanly to core columns so the user isn't blocked.
  let savedRow = null;
  const withJsonb = await supabase
    .from("style_profiles")
    .upsert(
      {
        ...baseRecord,
        questionnaire_responses: payload as unknown as Json,
        questionnaire_analysis: analysis as unknown as Json,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (withJsonb.error) {
    const missingColumn =
      withJsonb.error.code === "42703" ||
      withJsonb.error.code === "PGRST204" ||
      withJsonb.error.message.toLowerCase().includes("questionnaire_");

    if (!missingColumn) {
      return jsonError("Could not save your Style DNA questionnaire.", 500);
    }

    const fallbackSave = await supabase
      .from("style_profiles")
      .upsert(baseRecord, { onConflict: "user_id" })
      .select("*")
      .single();

    if (fallbackSave.error || !fallbackSave.data) {
      return jsonError("Could not save your Style DNA profile.", 500);
    }
    savedRow = fallbackSave.data;

    // Persist the full JSON snapshot in style_preferences so /style-dna and
    // /discover hydrate identically even before migration 20261221000001 runs.
    await supabase
      .from("style_preferences")
      .delete()
      .eq("user_id", user.id)
      .eq("preference_type", "questionnaire_snapshot");

    await supabase.from("style_preferences").insert({
      user_id: user.id,
      preference_type: "questionnaire_snapshot",
      preference_value: JSON.stringify({
        questionnaireResponses: payload,
        questionnaireAnalysis: analysis,
      }),
      sentiment: "like",
      source: "onboarding",
    });
  } else {
    savedRow = withJsonb.data;
  }

  // Record a clean human-readable timestamped preference signal
  await supabase.from("style_preferences").insert({
    user_id: user.id,
    preference_type: "style",
    preference_value: `${payload.responses.fashionAesthetic} · ${payload.responses.colourPreference} · ${payload.responses.clothingFit}`,
    sentiment: "like",
    source: "onboarding",
  });

  const { data: signalRows } = await supabase
    .from("style_preferences")
    .select("*")
    .eq("user_id", user.id)
    .neq("preference_type", "questionnaire_snapshot")
    .order("created_at", { ascending: false })
    .limit(30);

  const mappedProfile = mapStyleProfileRow(savedRow, user.id);

  return jsonOk({
    profile: {
      ...mappedProfile,
      questionnaireResponses: payload,
      questionnaireAnalysis: analysis,
    },
    signals: (signalRows ?? []).map(mapSignalRow),
  });
}
