import type { Outfit, PaginatedResult, WardrobeItem } from "@/types/domain";

export interface DashboardMetricCardData {
  id: "wardrobe_ready" | "style_dna" | "closet_balance" | "closet_styled";
  label: string;
  percentage: number;
  detail: string;
  href: string;
  accentColor: string;
}

export interface DashboardInitialData {
  wardrobe: PaginatedResult<WardrobeItem>;
  savedOutfits: PaginatedResult<Outfit>;
  metrics: DashboardMetricCardData[];
}

function getCorePillar(category: string): string {
  if (["tops", "kurta", "kurti"].includes(category)) return "tops";
  if (["bottoms", "ethnic_bottoms"].includes(category)) return "bottoms";
  if (category === "footwear") return "footwear";
  if (
    ["outerwear", "dresses", "saree", "lehenga", "indo_western"].includes(
      category
    )
  ) {
    return "layers_and_onepiece";
  }
  return "accessories";
}

/**
 * Pure helper that computes 4 honest, real measured Dashboard radial metrics
 * strictly from recorded wardrobe items, Style DNA state, and saved outfits.
 */
export function computeDashboardMetrics(params: {
  allItems: { id: string; category: string; status: string }[];
  styledItemIds: Set<string>;
  styleProfile: {
    onboardingCompleted: boolean;
    hasQuestionnaire: boolean;
    primaryAestheticTitle?: string | null;
    preferredStylesCount: number;
    preferredColorsCount: number;
    preferredFitsCount: number;
    comfortCount: number;
  } | null;
}): DashboardMetricCardData[] {
  const totalItems = params.allItems.length;
  const availableItems = params.allItems.filter(
    (item) => item.status === "available"
  ).length;

  // 1. Wardrobe Ready (% of items currently available to wear)
  const readyPct =
    totalItems > 0 ? Math.round((availableItems / totalItems) * 100) : 0;

  // 2. Style DNA completion (% measured from questionnaire & saved preferences)
  let dnaPct = 0;
  let dnaDetail = "Take the style quiz";
  if (params.styleProfile) {
    if (params.styleProfile.hasQuestionnaire) {
      dnaPct = 100;
      dnaDetail =
        params.styleProfile.primaryAestheticTitle?.trim() || "Quiz completed";
    } else {
      const filledSignals = [
        params.styleProfile.preferredStylesCount > 0,
        params.styleProfile.preferredColorsCount > 0,
        params.styleProfile.preferredFitsCount > 0,
        params.styleProfile.comfortCount > 0,
        params.styleProfile.onboardingCompleted,
      ].filter(Boolean).length;
      dnaPct = Math.round((filledSignals / 5) * 100);
      dnaDetail =
        dnaPct === 100
          ? "Profile complete"
          : dnaPct > 0
            ? `${filledSignals} of 5 preferences set`
            : "Take the style quiz";
    }
  }

  // 3. Closet Balance (% of 5 core wardrobe pillars covered)
  const coveredPillars = new Set(
    params.allItems.map((item) => getCorePillar(item.category))
  ).size;
  const balancePct =
    totalItems > 0 ? Math.min(100, Math.round((coveredPillars / 5) * 100)) : 0;

  // 4. Closet Styled (% of owned wardrobe pieces used in saved outfits)
  const uniqueStyledCount = params.allItems.filter((item) =>
    params.styledItemIds.has(item.id)
  ).length;
  const styledPct =
    totalItems > 0
      ? Math.min(100, Math.round((uniqueStyledCount / totalItems) * 100))
      : 0;

  return [
    {
      id: "wardrobe_ready",
      label: "Wardrobe Ready",
      percentage: readyPct,
      detail:
        totalItems > 0
          ? `${availableItems} of ${totalItems} available`
          : "Add clothes to track",
      href: "/wardrobe",
      accentColor: "#c85524",
    },
    {
      id: "style_dna",
      label: "Style DNA",
      percentage: dnaPct,
      detail: dnaDetail,
      href: "/style-dna",
      accentColor: "#4e7a5b",
    },
    {
      id: "closet_balance",
      label: "Closet Balance",
      percentage: balancePct,
      detail:
        totalItems > 0
          ? `${coveredPillars} of 5 core categories`
          : "0 categories added",
      href: "/wardrobe/categories",
      accentColor: "#d49442",
    },
    {
      id: "closet_styled",
      label: "Closet Styled",
      percentage: styledPct,
      detail:
        totalItems > 0
          ? `${uniqueStyledCount} of ${totalItems} in saved looks`
          : "Save outfits to track",
      href: "/outfits",
      accentColor: "#a82438",
    },
  ];
}
