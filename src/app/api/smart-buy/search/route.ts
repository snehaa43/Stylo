import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapStyleProfileRow, mapWardrobeRow } from "@/lib/api/mappers";
import { searchMatchingClothingOnWebWithGemini } from "@/lib/gemini/service";
import { smartBuyWebSearchSchema } from "@/lib/validations/smart-buy";
import {
  styleDnaAiAnalysisOutputSchema,
  styleDnaQuestionnairePayloadSchema,
} from "@/lib/validations/style-dna";
import type {
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
} from "@/types/domain";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const aiLimit = enforceUserRateLimit(user.id, "ai");
  if (aiLimit) return aiLimit;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = smartBuyWebSearchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Enter an occasion to search the web.",
      400
    );
  }

  const [{ data: wardrobeRows }, { data: styleRow }, { data: snapshotRow }] =
    await Promise.all([
      supabase
        .from("wardrobe_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "available"),
      supabase
        .from("style_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("style_preferences")
        .select("preference_value, created_at")
        .eq("user_id", user.id)
        .eq("preference_type", "questionnaire_snapshot")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const availableItems = await Promise.all(
    (wardrobeRows ?? []).map((row) => mapWardrobeRow(supabase, row))
  );
  const styleProfile = mapStyleProfileRow(styleRow ?? null, user.id);

  // Hydrate Style DNA questionnaire insights from snapshot fallback if needed
  if (
    (!styleProfile.questionnaireResponses ||
      !styleProfile.questionnaireAnalysis) &&
    snapshotRow?.preference_value
  ) {
    try {
      const parsedSnapshot = JSON.parse(snapshotRow.preference_value) as {
        questionnaireResponses?: unknown;
        questionnaireAnalysis?: Record<string, unknown>;
      };
      if (!styleProfile.questionnaireResponses) {
        const resCheck = styleDnaQuestionnairePayloadSchema.safeParse(
          parsedSnapshot.questionnaireResponses
        );
        if (resCheck.success) {
          styleProfile.questionnaireResponses =
            resCheck.data as StyleDnaQuestionnairePayload;
        }
      }
      if (
        !styleProfile.questionnaireAnalysis &&
        parsedSnapshot.questionnaireAnalysis
      ) {
        const raw = parsedSnapshot.questionnaireAnalysis;
        const analysisCheck = styleDnaAiAnalysisOutputSchema.safeParse(raw);
        if (analysisCheck.success) {
          styleProfile.questionnaireAnalysis = {
            ...analysisCheck.data,
            generatedAt:
              typeof raw.generatedAt === "string"
                ? raw.generatedAt
                : snapshotRow.created_at,
            source: raw.source === "gemini" ? "gemini" : "fallback",
          } satisfies StyleDnaAiAnalysis;
        }
      }
    } catch {
      // Ignore malformed snapshot
    }
  }

  const result = await searchMatchingClothingOnWebWithGemini({
    occasion: parsed.data.occasion,
    query: parsed.data.query,
    category: parsed.data.category,
    availableItems,
    styleProfile,
  });

  return jsonOk(result);
}
