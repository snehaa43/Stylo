import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveMediaUrl } from "@/lib/api/upload";
import {
  styleDnaAiAnalysisOutputSchema,
  styleDnaQuestionnairePayloadSchema,
} from "@/lib/validations/style-dna";
import type { Database } from "@/types/database";
import type {
  Outfit,
  OutfitItemDetail,
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
  StylePreferenceSignal,
  StyleProfile,
  WardrobeCategory,
  WardrobeItem,
  WardrobeStatus,
} from "@/types/domain";

type WardrobeRow = Database["public"]["Tables"]["wardrobe_items"]["Row"];
type StyleProfileRow = Database["public"]["Tables"]["style_profiles"]["Row"];
type SignalRow = Database["public"]["Tables"]["style_preferences"]["Row"];
type OutfitRow = Database["public"]["Tables"]["outfits"]["Row"];

export async function mapWardrobeRow(
  supabase: SupabaseClient<Database>,
  row: WardrobeRow
): Promise<WardrobeItem> {
  const imageUrl = await resolveMediaUrl(supabase, row.image_path);
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    category: row.category as WardrobeCategory,
    subcategory: row.subcategory,
    color: row.color,
    pattern: row.pattern,
    style: row.style,
    fit: row.fit,
    occasions: row.occasions ?? [],
    imagePath: row.image_path,
    imageUrl,
    status: row.status as WardrobeStatus,
    isFavorite: row.is_favorite,
    price: row.price !== null ? Number(row.price) : null,
    currency: row.currency,
    metadata:
      row.metadata && typeof row.metadata === "object" && !Array.isArray(row.metadata)
        ? (row.metadata as Record<string, unknown>)
        : {},
    createdAt: row.created_at,
  };
}

export function mapStyleProfileRow(
  row: StyleProfileRow | null,
  userId: string
): StyleProfile {
  if (!row) {
    return {
      id: "",
      userId,
      preferredStyles: [],
      preferredColors: [],
      preferredFits: [],
      dislikedStyles: [],
      comfortPreferences: [],
      summary: null,
      onboardingCompleted: false,
      questionnaireResponses: null,
      questionnaireAnalysis: null,
      updatedAt: new Date().toISOString(),
    };
  }

  const parsedResponses = styleDnaQuestionnairePayloadSchema.safeParse(
    row.questionnaire_responses
  );
  const questionnaireResponses: StyleDnaQuestionnairePayload | null =
    parsedResponses.success ? parsedResponses.data : null;

  let questionnaireAnalysis: StyleDnaAiAnalysis | null = null;
  if (row.questionnaire_analysis && typeof row.questionnaire_analysis === "object") {
    const rawAnalysis = row.questionnaire_analysis as Record<string, unknown>;
    const parsedAnalysis = styleDnaAiAnalysisOutputSchema.safeParse(rawAnalysis);
    if (parsedAnalysis.success) {
      questionnaireAnalysis = {
        ...parsedAnalysis.data,
        generatedAt:
          typeof rawAnalysis.generatedAt === "string"
            ? rawAnalysis.generatedAt
            : row.updated_at,
        source: rawAnalysis.source === "gemini" ? "gemini" : "fallback",
      };
    }
  }

  return {
    id: row.id,
    userId: row.user_id,
    preferredStyles: row.preferred_styles ?? [],
    preferredColors: row.preferred_colors ?? [],
    preferredFits: row.preferred_fits ?? [],
    dislikedStyles: row.disliked_styles ?? [],
    comfortPreferences: row.comfort_preferences ?? [],
    summary: row.summary,
    onboardingCompleted: row.onboarding_completed,
    questionnaireResponses,
    questionnaireAnalysis,
    updatedAt: row.updated_at,
  };
}

export function mapSignalRow(row: SignalRow): StylePreferenceSignal {
  return {
    id: row.id,
    userId: row.user_id,
    preferenceType: row.preference_type as StylePreferenceSignal["preferenceType"],
    preferenceValue: row.preference_value,
    sentiment: row.sentiment as StylePreferenceSignal["sentiment"],
    source: row.source as StylePreferenceSignal["source"],
    createdAt: row.created_at,
  };
}

export async function hydrateOutfits(
  supabase: SupabaseClient<Database>,
  rows: OutfitRow[]
): Promise<Outfit[]> {
  if (rows.length === 0) return [];
  const outfitIds = rows.map((r) => r.id);

  const { data: joinRows } = await supabase
    .from("outfit_items")
    .select("id, outfit_id, wardrobe_item_id, position")
    .in("outfit_id", outfitIds)
    .order("position", { ascending: true });

  const itemIds = Array.from(
    new Set((joinRows ?? []).map((j) => j.wardrobe_item_id))
  );

  const { data: itemRows } =
    itemIds.length > 0
      ? await supabase
          .from("wardrobe_items")
          .select("*")
          .in("id", itemIds)
      : { data: [] as WardrobeRow[] };

  const mappedItems = await Promise.all(
    (itemRows ?? []).map((r) => mapWardrobeRow(supabase, r))
  );
  const itemById = new Map(mappedItems.map((i) => [i.id, i]));

  const { data: feedbackRows } = await supabase
    .from("outfit_feedback")
    .select("outfit_id, feedback_type, created_at")
    .in("outfit_id", outfitIds)
    .order("created_at", { ascending: false });

  const latestFeedback = new Map<string, "like" | "dislike">();
  for (const fb of feedbackRows ?? []) {
    if (
      !latestFeedback.has(fb.outfit_id) &&
      (fb.feedback_type === "like" || fb.feedback_type === "dislike")
    ) {
      latestFeedback.set(fb.outfit_id, fb.feedback_type);
    }
  }

  return rows.map((row) => {
    const details: OutfitItemDetail[] = (joinRows ?? [])
      .filter((j) => j.outfit_id === row.id)
      .map((j) => {
        const item = itemById.get(j.wardrobe_item_id);
        if (!item) return null;
        return {
          id: j.id,
          outfitId: j.outfit_id,
          wardrobeItemId: j.wardrobe_item_id,
          position: j.position,
          item,
        };
      })
      .filter((x): x is OutfitItemDetail => x !== null);

    const ctxObj =
      row.context_used &&
      typeof row.context_used === "object" &&
      !Array.isArray(row.context_used)
        ? (row.context_used as Record<string, unknown>)
        : {};

    return {
      id: row.id,
      userId: row.user_id,
      name: row.name,
      occasion: row.occasion,
      style: row.style,
      explanation: row.explanation,
      stylingTip: row.styling_tip,
      contextUsed: {
        occasion: String(ctxObj.occasion ?? row.occasion),
        style:
          typeof ctxObj.style === "string" ? ctxObj.style : row.style,
        weather:
          typeof ctxObj.weather === "string" ? ctxObj.weather : null,
        weatherSource:
          typeof ctxObj.weatherSource === "string"
            ? ctxObj.weatherSource
            : null,
        comfort:
          typeof ctxObj.comfort === "string" ? ctxObj.comfort : null,
        commute:
          typeof ctxObj.commute === "string" ? ctxObj.commute : null,
        extraNotes:
          typeof ctxObj.extraNotes === "string" ? ctxObj.extraNotes : null,
      },
      isSaved: row.is_saved,
      items: details,
      feedback: latestFeedback.get(row.id) ?? null,
      createdAt: row.created_at,
    };
  });
}
