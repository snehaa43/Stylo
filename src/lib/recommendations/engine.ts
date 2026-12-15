import type {
  GeminiOutfitCandidate,
  StyleProfile,
  WardrobeItem,
} from "@/types/domain";

export interface CandidateCombination {
  id: string;
  itemIds: string[];
  items: WardrobeItem[];
  score: number;
  reasons: string[];
}

export interface RecommendationContext {
  occasion: string;
  style?: string;
  weather?: string | null;
  comfort?: string | null;
  commute?: string | null;
  extraRequirements?: string | null;
}

const TOP_LIKE_CATEGORIES = new Set(["tops", "kurta", "kurti", "indo_western"]);
const BOTTOM_LIKE_CATEGORIES = new Set(["bottoms", "ethnic_bottoms"]);
const ONE_PIECE_CATEGORIES = new Set(["saree", "lehenga", "dresses"]);
const NEUTRAL_COLORS = new Set([
  "ivory",
  "white",
  "black",
  "beige",
  "grey",
  "navy",
  "indigo",
  "tan",
  "cream",
]);

/**
 * Deterministic filter ensuring only owned, available items that respect user
 * disliked constraints enter candidate generation (PRD §5.3, §7.4, §10.3).
 */
export function filterEligibleWardrobeItems(
  items: WardrobeItem[],
  userId: string,
  styleProfile: StyleProfile | null
): WardrobeItem[] {
  const disliked = new Set(
    (styleProfile?.dislikedStyles ?? []).map((d) => d.trim().toLowerCase())
  );

  return items.filter((item) => {
    if (item.userId !== userId) return false;
    if (item.status !== "available") return false;
    if (disliked.size > 0) {
      const styleLower = (item.style ?? "").toLowerCase();
      const colorLower = item.color.toLowerCase();
      if (disliked.has(styleLower) || disliked.has(colorLower)) {
        return false;
      }
    }
    return true;
  });
}

function scoreCombo(
  items: WardrobeItem[],
  context: RecommendationContext,
  styleProfile: StyleProfile | null
): { score: number; reasons: string[] } {
  let score = 10;
  const reasons: string[] = [];
  const preferredColors = new Set(
    (styleProfile?.preferredColors ?? []).map((c) => c.toLowerCase())
  );
  const preferredStyles = new Set(
    (styleProfile?.preferredStyles ?? []).map((s) => s.toLowerCase())
  );

  for (const item of items) {
    if (item.occasions.includes(context.occasion)) {
      score += 5;
      reasons.push(`${item.name} matches ${context.occasion}`);
    }
    if (
      context.style &&
      item.style?.toLowerCase() === context.style.toLowerCase()
    ) {
      score += 4;
    }
    if (preferredColors.has(item.color.toLowerCase())) {
      score += 2;
    }
    if (item.style && preferredStyles.has(item.style.toLowerCase())) {
      score += 2;
    }
    if (item.isFavorite) {
      score += 1;
    }
  }

  const neutralCount = items.filter((i) =>
    NEUTRAL_COLORS.has(i.color.toLowerCase())
  ).length;
  if (neutralCount >= 1) {
    score += 3;
    reasons.push("balanced with neutral tones");
  }

  // Prefer ethnic pairings for festive/wedding/traditional_day
  if (
    ["festive", "wedding", "traditional_day"].includes(context.occasion) &&
    items.some((i) =>
      ["saree", "kurta", "kurti", "lehenga", "indo_western"].includes(i.category)
    )
  ) {
    score += 6;
    reasons.push("culturally suited for ethnic/festive occasion");
  }

  return { score, reasons };
}

/**
 * Generates and scores deterministic candidate combinations strictly from
 * eligible owned items before invoking Gemini reasoning.
 */
export function buildCandidateCombinations(
  eligibleItems: WardrobeItem[],
  context: RecommendationContext,
  styleProfile: StyleProfile | null,
  maxCandidates = 12
): CandidateCombination[] {
  const tops = eligibleItems.filter((i) => TOP_LIKE_CATEGORIES.has(i.category));
  const bottoms = eligibleItems.filter((i) =>
    BOTTOM_LIKE_CATEGORIES.has(i.category)
  );
  const onePieces = eligibleItems.filter((i) =>
    ONE_PIECE_CATEGORIES.has(i.category)
  );
  const footwear = eligibleItems.filter((i) => i.category === "footwear");
  const outerwear = eligibleItems.filter((i) => i.category === "outerwear");

  const candidates: CandidateCombination[] = [];
  let counter = 0;

  for (const top of tops) {
    for (const bottom of bottoms) {
      const base = footwear[0] ? [top, bottom, footwear[0]] : [top, bottom];
      const withLayer =
        outerwear[0] && context.weather?.toLowerCase().includes("cool")
          ? [...base, outerwear[0]]
          : base;

      const { score, reasons } = scoreCombo(withLayer, context, styleProfile);
      candidates.push({
        id: `cand-${++counter}`,
        itemIds: withLayer.map((i) => i.id),
        items: withLayer,
        score,
        reasons,
      });
    }
  }

  for (const piece of onePieces) {
    const base = footwear[0] ? [piece, footwear[0]] : [piece];
    const { score, reasons } = scoreCombo(base, context, styleProfile);
    candidates.push({
      id: `cand-${++counter}`,
      itemIds: base.map((i) => i.id),
      items: base,
      score,
      reasons,
    });
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, maxCandidates);
}

/**
 * Strictly validates Gemini's returned outfits: EVERY itemId must exist in the
 * user's eligible (owned & available) wardrobe set. Invalid or hallucinated
 * outfits are discarded (PRD §10.5).
 */
export function validateRecommendedOutfits(
  rawOutfits: GeminiOutfitCandidate[],
  eligibleItems: WardrobeItem[]
): GeminiOutfitCandidate[] {
  const allowedIds = new Set(eligibleItems.map((i) => i.id));
  const valid: GeminiOutfitCandidate[] = [];

  for (const outfit of rawOutfits) {
    const uniqueIds = Array.from(new Set(outfit.itemIds));
    if (uniqueIds.length === 0) continue;
    const allOwnedAndAvailable = uniqueIds.every((id) => allowedIds.has(id));
    if (!allOwnedAndAvailable) continue;

    valid.push({
      ...outfit,
      itemIds: uniqueIds,
    });
  }

  return valid;
}

/**
 * Deterministic fallback when Gemini is unavailable, times out, or returns
 * unusable output, guaranteeing graceful degradation (PRD §12 availability).
 */
export function buildDeterministicFallbackOutfits(
  candidates: CandidateCombination[],
  context: RecommendationContext,
  limit = 3
): GeminiOutfitCandidate[] {
  return candidates.slice(0, limit).map((cand, idx) => {
    const names = cand.items.map((i) => i.name).join(" + ");
    return {
      name: `${context.occasion.replaceAll("_", " ")} Option ${idx + 1}`.replace(
        /^\w/,
        (c) => c.toUpperCase()
      ),
      itemIds: cand.itemIds,
      occasion: context.occasion,
      style: context.style || cand.items[0]?.style || "minimal",
      explanation: `Combines your available ${names} (${cand.reasons.slice(0, 2).join("; ") || "coordinated wardrobe staples"}).`,
      stylingTip:
        "Adjust layers or accessories you own to match comfort and weather.",
    };
  });
}
