import {
  computeDashboardMetrics,
  type DashboardInitialData,
} from "@/features/dashboard/metrics";
import { hydrateOutfits, mapWardrobeRows } from "@/lib/api/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type { DashboardInitialData, DashboardMetricCardData } from "@/features/dashboard/metrics";

/**
 * Fetches initial Dashboard wardrobe, saved outfits, and real measured radial
 * graph metrics directly on the server in parallel.
 */
export async function getDashboardInitialData(
  userId: string
): Promise<DashboardInitialData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const [
      { data: wardrobeRows, count: wardrobeCount, error: wardrobeError },
      { data: outfitRows, count: outfitCount, error: outfitError },
      { data: allWardrobeLight },
      { data: savedOutfitIdsRows },
      { data: styleRow },
    ] = await Promise.all([
      supabase
        .from("wardrobe_items")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(0, 3),
      supabase
        .from("outfits")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .eq("is_saved", true)
        .order("created_at", { ascending: false })
        .range(0, 2),
      supabase
        .from("wardrobe_items")
        .select("id, category, status")
        .eq("user_id", userId),
      supabase
        .from("outfits")
        .select("id")
        .eq("user_id", userId)
        .eq("is_saved", true),
      supabase
        .from("style_profiles")
        .select(
          "onboarding_completed, preferred_styles, preferred_colors, preferred_fits, comfort_preferences, questionnaire_responses, questionnaire_analysis"
        )
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    if (wardrobeError || outfitError) {
      return null;
    }

    const savedIds = (savedOutfitIdsRows ?? []).map((row) => row.id);

    const [mappedWardrobe, hydratedOutfits, styledJoinRes] = await Promise.all([
      mapWardrobeRows(supabase, wardrobeRows ?? []),
      hydrateOutfits(supabase, outfitRows ?? []),
      savedIds.length > 0
        ? supabase
            .from("outfit_items")
            .select("wardrobe_item_id")
            .in("outfit_id", savedIds)
        : Promise.resolve({ data: [] as { wardrobe_item_id: string }[] }),
    ]);

    const styledItemIds = new Set(
      (styledJoinRes.data ?? []).map((row) => row.wardrobe_item_id)
    );

    const rawAnalysis =
      styleRow?.questionnaire_analysis &&
      typeof styleRow.questionnaire_analysis === "object" &&
      !Array.isArray(styleRow.questionnaire_analysis)
        ? (styleRow.questionnaire_analysis as Record<string, unknown>)
        : null;
    const primaryAestheticObj =
      rawAnalysis?.primaryAesthetic &&
      typeof rawAnalysis.primaryAesthetic === "object" &&
      !Array.isArray(rawAnalysis.primaryAesthetic)
        ? (rawAnalysis.primaryAesthetic as Record<string, unknown>)
        : null;

    const metrics = computeDashboardMetrics({
      allItems: allWardrobeLight ?? [],
      styledItemIds,
      styleProfile: styleRow
        ? {
            onboardingCompleted: Boolean(styleRow.onboarding_completed),
            hasQuestionnaire: Boolean(styleRow.questionnaire_responses),
            primaryAestheticTitle:
              typeof primaryAestheticObj?.title === "string"
                ? primaryAestheticObj.title
                : null,
            preferredStylesCount: styleRow.preferred_styles?.length ?? 0,
            preferredColorsCount: styleRow.preferred_colors?.length ?? 0,
            preferredFitsCount: styleRow.preferred_fits?.length ?? 0,
            comfortCount: styleRow.comfort_preferences?.length ?? 0,
          }
        : null,
    });

    const totalWardrobe = wardrobeCount ?? mappedWardrobe.length;
    const totalOutfits = outfitCount ?? hydratedOutfits.length;

    return {
      wardrobe: {
        items: mappedWardrobe,
        page: 1,
        pageSize: 4,
        total: totalWardrobe,
        hasMore: mappedWardrobe.length < totalWardrobe,
      },
      savedOutfits: {
        items: hydratedOutfits,
        page: 1,
        pageSize: 3,
        total: totalOutfits,
        hasMore: hydratedOutfits.length < totalOutfits,
      },
      metrics,
    };
  } catch {
    return null;
  }
}
