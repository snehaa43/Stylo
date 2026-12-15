import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { mapWardrobeRow } from "@/lib/api/mappers";
import {
  WARDROBE_CATEGORY_LABELS,
  type WardrobeCategory,
  type WardrobeInsightsReport,
} from "@/types/domain";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const [{ data: itemRows, error: itemError }, { data: historyRows }] =
    await Promise.all([
      supabase
        .from("wardrobe_items")
        .select("*")
        .eq("user_id", user.id),
      supabase
        .from("outfit_history")
        .select("id, outfit_id")
        .eq("user_id", user.id),
    ]);

  if (itemError) {
    return jsonError("Could not compute wardrobe insights.", 500);
  }

  const items = await Promise.all(
    (itemRows ?? []).map((r) => mapWardrobeRow(supabase, r))
  );
  const available = items.filter((i) => i.status === "available");

  // Compute wear counts strictly from recorded outfit_history -> outfit_items
  const wornOutfitIds = Array.from(
    new Set((historyRows ?? []).map((h) => h.outfit_id))
  );
  const { data: outfitItemRows } =
    wornOutfitIds.length > 0
      ? await supabase
          .from("outfit_items")
          .select("outfit_id, wardrobe_item_id")
          .in("outfit_id", wornOutfitIds)
      : { data: [] as { outfit_id: string; wardrobe_item_id: string }[] };

  const outfitWearCount = new Map<string, number>();
  for (const h of historyRows ?? []) {
    outfitWearCount.set(h.outfit_id, (outfitWearCount.get(h.outfit_id) ?? 0) + 1);
  }

  const itemWearCount = new Map<string, number>();
  for (const oi of outfitItemRows ?? []) {
    const wears = outfitWearCount.get(oi.outfit_id) ?? 0;
    if (wears > 0) {
      itemWearCount.set(
        oi.wardrobe_item_id,
        (itemWearCount.get(oi.wardrobe_item_id) ?? 0) + wears
      );
    }
  }

  const catCounts = new Map<WardrobeCategory, number>();
  const colorCounts = new Map<string, number>();
  for (const item of items) {
    catCounts.set(item.category, (catCounts.get(item.category) ?? 0) + 1);
    colorCounts.set(item.color, (colorCounts.get(item.color) ?? 0) + 1);
  }

  const wornItems = items
    .filter((i) => (itemWearCount.get(i.id) ?? 0) > 0)
    .map((item) => ({ item, wearCount: itemWearCount.get(item.id) ?? 0 }))
    .sort((a, b) => b.wearCount - a.wearCount);

  const unusedRecently = items.filter((i) => !itemWearCount.has(i.id));

  const topsCount = available.filter((i) =>
    ["tops", "kurta", "kurti", "indo_western"].includes(i.category)
  ).length;
  const bottomsCount = available.filter((i) =>
    ["bottoms", "ethnic_bottoms"].includes(i.category)
  ).length;
  const onePieceCount = available.filter((i) =>
    ["saree", "lehenga", "dresses"].includes(i.category)
  ).length;

  const gaps: WardrobeInsightsReport["wardrobeGaps"] = [];
  if (items.length > 0 && !catCounts.has("accessories")) {
    gaps.push({
      category: "Accessories",
      evidence: "0 accessories recorded in your wardrobe.",
      impact:
        "A versatile neutral bag or watch can elevate both everyday and formal outfits.",
    });
  }
  if (
    (catCounts.has("kurta") || catCounts.has("kurti")) &&
    !catCounts.has("ethnic_bottoms")
  ) {
    gaps.push({
      category: "Ethnic Bottoms",
      evidence:
        "Kurtas/kurtis are recorded, with 0 ethnic bottoms (palazzos, churidars, or tailored trousers).",
      impact:
        "A neutral bottom expands festive and traditional-day outfit combinations.",
    });
  }

  const costPerWear = wornItems
    .filter(({ item }) => item.price !== null && item.price > 0)
    .map(({ item, wearCount }) => ({
      item,
      price: item.price!,
      currency: item.currency,
      wearCount,
      costPerWear: Math.round((item.price! / wearCount) * 100) / 100,
    }));

  const report: WardrobeInsightsReport = {
    totalItems: items.length,
    availableItems: available.length,
    recordedWearEvents: (historyRows ?? []).length,
    categoryDistribution: Array.from(catCounts.entries()).map(
      ([category, count]) => ({
        category,
        label: WARDROBE_CATEGORY_LABELS[category] ?? category,
        count,
      })
    ),
    colorDistribution: Array.from(colorCounts.entries()).map(
      ([color, count]) => ({ color, count })
    ),
    mostWorn: wornItems.slice(0, 5),
    leastWorn: [...wornItems].reverse().slice(0, 5),
    unusedRecently,
    estimatedCombinations: topsCount * bottomsCount + onePieceCount,
    wardrobeGaps: gaps,
    costPerWear,
    measuredVsEstimatedNote:
      "Item counts, wear counts, and cost-per-wear are measured strictly from recorded wardrobe items and confirmed wear logs. Potential combinations and gap observations are estimates.",
  };

  return jsonOk(report);
}
