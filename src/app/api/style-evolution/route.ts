import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import type { StyleEvolutionReport } from "@/types/domain";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [
    { data: wardrobeRows, error: wErr },
    { data: historyRows },
    { data: signalRows },
    { data: outfitRows },
  ] = await Promise.all([
    supabase
      .from("wardrobe_items")
      .select("style, color")
      .eq("user_id", user.id),
    supabase
      .from("outfit_history")
      .select("outfit_id, worn_at")
      .eq("user_id", user.id)
      .gte("worn_at", thirtyDaysAgo)
      .order("worn_at", { ascending: false }),
    supabase
      .from("style_preferences")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("outfits")
      .select("id, name")
      .eq("user_id", user.id),
  ]);

  if (wErr) {
    return jsonError("Could not calculate Style Evolution report.", 500);
  }

  const outfitNameById = new Map((outfitRows ?? []).map((o) => [o.id, o.name]));
  const wearCounts = new Map<string, number>();
  for (const h of historyRows ?? []) {
    wearCounts.set(h.outfit_id, (wearCounts.get(h.outfit_id) ?? 0) + 1);
  }

  const styleMap = new Map<string, number>();
  const colorMap = new Map<string, number>();
  for (const w of wardrobeRows ?? []) {
    if (w.style) styleMap.set(w.style, (styleMap.get(w.style) ?? 0) + 1);
    colorMap.set(w.color, (colorMap.get(w.color) ?? 0) + 1);
  }

  const historyCount = (historyRows ?? []).length;
  const signalCount = (signalRows ?? []).length;
  const hasSufficientData = historyCount >= 3 && signalCount >= 3;

  const report: StyleEvolutionReport = {
    periodLabel: "Last 30 days",
    dataRangeStart: (historyRows ?? []).at(-1)?.worn_at ?? null,
    dataRangeEnd: (historyRows ?? [])[0]?.worn_at ?? null,
    hasSufficientData,
    insufficientDataReason: hasSufficientData
      ? null
      : `Only ${historyCount} confirmed wear event(s) and ${signalCount} preference signal(s) recorded in the last 30 days. Stylo requires at least 3 wear events and 3 preference signals before claiming a trend.`,
    dataSourcesUsed: [
      `${(wardrobeRows ?? []).length} wardrobe items`,
      `${historyCount} confirmed wear logs (30d)`,
      `${signalCount} explicit preference signals`,
    ],
    topStyles: Array.from(styleMap.entries())
      .map(([style, count]) => ({ style, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    topColors: Array.from(colorMap.entries())
      .map(([color, count]) => ({ color, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    mostUsedOutfits: Array.from(wearCounts.entries())
      .map(([outfitId, wearCount]) => ({
        outfitId,
        outfitName: outfitNameById.get(outfitId) ?? "Saved Outfit",
        wearCount,
      }))
      .sort((a, b) => b.wearCount - a.wearCount)
      .slice(0, 5),
    recentPreferenceChanges: (signalRows ?? []).slice(0, 8).map((s) => ({
      preference: `${s.preference_type}: ${s.preference_value}`,
      sentiment: s.sentiment as "like" | "dislike" | "neutral",
      source: s.source,
      recordedAt: s.created_at,
    })),
    monthlySummary: hasSufficientData
      ? `Based on ${historyCount} confirmed wear events and ${signalCount} preference signals over the last 30 days, your most consistent aesthetic leans toward ${Array.from(styleMap.keys()).slice(0, 2).join(" and ") || "balanced everyday staples"}.`
      : null,
  };

  return jsonOk(report);
}
