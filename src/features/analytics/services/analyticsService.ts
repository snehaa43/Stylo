import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type {
  CalendarPlanCreateInput,
  CalendarPlanUpdateInput,
  HistoryLogInput,
} from "@/lib/validations/calendar";
import {
  WARDROBE_CATEGORY_LABELS,
  type OutfitCalendarEntry,
  type OutfitHistoryEntry,
  type PaginatedResult,
  type StyleEvolutionReport,
  type WardrobeCategory,
  type WardrobeInsightsReport,
} from "@/types/domain";

export interface AnalyticsService {
  getWardrobeInsights(): Promise<WardrobeInsightsReport>;
  listCalendarPlans(): Promise<OutfitCalendarEntry[]>;
  createCalendarPlan(input: CalendarPlanCreateInput): Promise<OutfitCalendarEntry>;
  updateCalendarPlan(input: CalendarPlanUpdateInput): Promise<OutfitCalendarEntry>;
  deleteCalendarPlan(id: string): Promise<void>;
  listHistory(page?: number, pageSize?: number): Promise<PaginatedResult<OutfitHistoryEntry>>;
  logWearEvent(input: HistoryLogInput): Promise<OutfitHistoryEntry>;
  getStyleEvolution(): Promise<StyleEvolutionReport>;
}

const mockAnalyticsService: AnalyticsService = {
  async getWardrobeInsights() {
    const store = getMockStore();
    const items = store.wardrobe;
    const available = items.filter((w) => w.status === "available");

    const catCounts = new Map<WardrobeCategory, number>();
    const colorCounts = new Map<string, number>();
    for (const item of items) {
      catCounts.set(item.category, (catCounts.get(item.category) ?? 0) + 1);
      colorCounts.set(item.color, (colorCounts.get(item.color) ?? 0) + 1);
    }

    // Count wears ONLY from recorded outfit_history events (PRD §7.9 acceptance)
    const wearCountByItem = new Map<string, number>();
    for (const entry of store.history) {
      for (const item of entry.items) {
        wearCountByItem.set(item.id, (wearCountByItem.get(item.id) ?? 0) + 1);
      }
    }

    const wornItems = items
      .filter((i) => (wearCountByItem.get(i.id) ?? 0) > 0)
      .map((item) => ({ item, wearCount: wearCountByItem.get(item.id) ?? 0 }))
      .sort((a, b) => b.wearCount - a.wearCount);

    const unusedRecently = items.filter((i) => !wearCountByItem.has(i.id));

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
    if (!catCounts.has("accessories")) {
      gaps.push({
        category: "Accessories",
        evidence: "0 items currently recorded in the accessories category.",
        impact:
          "A versatile neutral bag or watch can elevate both western and ethnic outfits without adding duplicate clothing.",
      });
    }
    if (!catCounts.has("ethnic_bottoms") && (catCounts.get("kurta") || catCounts.get("kurti"))) {
      gaps.push({
        category: "Ethnic Bottoms",
        evidence:
          "You own kurtas/kurtis but have 0 recorded ethnic bottoms (palazzos, churidars, or trousers).",
        impact:
          "A neutral pair of palazzos or trousers expands traditional-day and festive pairing options.",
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

    return {
      totalItems: items.length,
      availableItems: available.length,
      recordedWearEvents: store.history.length,
      categoryDistribution: Array.from(catCounts.entries()).map(
        ([category, count]) => ({
          category,
          label: WARDROBE_CATEGORY_LABELS[category],
          count,
        })
      ),
      colorDistribution: Array.from(colorCounts.entries()).map(
        ([color, count]) => ({ color, count })
      ),
      mostWorn: wornItems.slice(0, 3),
      leastWorn: [...wornItems].reverse().slice(0, 3),
      unusedRecently,
      estimatedCombinations: topsCount * bottomsCount + onePieceCount,
      wardrobeGaps: gaps,
      costPerWear,
      measuredVsEstimatedNote:
        "Category counts, wear counts, and cost-per-wear come strictly from recorded wardrobe items and confirmed wear logs. Potential combinations and wardrobe gap suggestions are estimates.",
    };
  },

  async listCalendarPlans() {
    const store = getMockStore();
    return [...store.calendar].sort((a, b) =>
      a.scheduledDate.localeCompare(b.scheduledDate)
    );
  },

  async createCalendarPlan(input) {
    const store = getMockStore();
    const outfit = store.outfits.find((o) => o.id === input.outfitId);
    if (!outfit) throw new Error("Selected outfit not found.");
    const entry: OutfitCalendarEntry = {
      id: `cal-${Date.now()}`,
      userId: store.styleProfile.userId,
      outfitId: outfit.id,
      outfitName: outfit.name,
      items: outfit.items.map((i) => i.item),
      scheduledDate: input.scheduledDate,
      eventName: input.eventName,
      status: input.status ?? "planned",
    };
    store.calendar.push(entry);
    return entry;
  },

  async updateCalendarPlan(input) {
    const store = getMockStore();
    const entry = store.calendar.find((c) => c.id === input.id);
    if (!entry) throw new Error("Calendar plan not found.");

    const previousStatus = entry.status;
    if (input.scheduledDate) entry.scheduledDate = input.scheduledDate;
    if (input.eventName) entry.eventName = input.eventName;
    if (input.status) entry.status = input.status;

    // Only log a wear event when the user explicitly confirms status === 'worn'
    if (input.status === "worn" && previousStatus !== "worn") {
      const outfit = store.outfits.find((o) => o.id === entry.outfitId);
      store.history.unshift({
        id: `hist-${Date.now()}`,
        userId: store.styleProfile.userId,
        outfitId: entry.outfitId,
        outfitName: entry.outfitName,
        occasion: outfit?.occasion ?? "casual",
        items: entry.items,
        wornAt: new Date().toISOString(),
        notes: `Confirmed worn for ${entry.eventName}.`,
      });
    }

    return { ...entry };
  },

  async deleteCalendarPlan(id) {
    const store = getMockStore();
    store.calendar = store.calendar.filter((c) => c.id !== id);
  },

  async listHistory(page = 1, pageSize = 15) {
    const store = getMockStore();
    const start = (page - 1) * pageSize;
    const paged = store.history.slice(start, start + pageSize);
    return {
      items: paged,
      page,
      pageSize,
      total: store.history.length,
      hasMore: start + paged.length < store.history.length,
    };
  },

  async logWearEvent(input) {
    const store = getMockStore();
    const outfit = store.outfits.find((o) => o.id === input.outfitId);
    if (!outfit) throw new Error("Outfit not found.");
    const entry: OutfitHistoryEntry = {
      id: `hist-${Date.now()}`,
      userId: store.styleProfile.userId,
      outfitId: outfit.id,
      outfitName: outfit.name,
      occasion: outfit.occasion,
      items: outfit.items.map((i) => i.item),
      wornAt: input.wornAt ?? new Date().toISOString(),
      notes: input.notes ?? null,
    };
    store.history.unshift(entry);
    return entry;
  },

  async getStyleEvolution() {
    const store = getMockStore();
    const totalSignals = store.signals.length + store.history.length;
    const hasSufficientData = store.history.length >= 3 && store.signals.length >= 3;

    const styleMap = new Map<string, number>();
    const colorMap = new Map<string, number>();
    for (const item of store.wardrobe) {
      if (item.style) {
        styleMap.set(item.style, (styleMap.get(item.style) ?? 0) + 1);
      }
      colorMap.set(item.color, (colorMap.get(item.color) ?? 0) + 1);
    }

    const outfitCounts = new Map<string, { name: string; count: number }>();
    for (const h of store.history) {
      const prev = outfitCounts.get(h.outfitId);
      outfitCounts.set(h.outfitId, {
        name: h.outfitName,
        count: (prev?.count ?? 0) + 1,
      });
    }

    return {
      periodLabel: "Last 30 days",
      dataRangeStart: store.history.at(-1)?.wornAt ?? null,
      dataRangeEnd: store.history[0]?.wornAt ?? null,
      hasSufficientData,
      insufficientDataReason: hasSufficientData
        ? null
        : `Only ${store.history.length} confirmed wear event(s) and ${store.signals.length} preference signal(s) recorded so far. Log at least 3 worn outfits and 3 preference signals before Stylo claims a style trend.`,
      dataSourcesUsed: [
        `${store.wardrobe.length} wardrobe items`,
        `${store.history.length} confirmed wear logs`,
        `${store.signals.length} explicit preference signals`,
      ],
      topStyles: Array.from(styleMap.entries())
        .map(([style, count]) => ({ style, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4),
      topColors: Array.from(colorMap.entries())
        .map(([color, count]) => ({ color, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      mostUsedOutfits: Array.from(outfitCounts.entries())
        .map(([outfitId, info]) => ({
          outfitId,
          outfitName: info.name,
          wearCount: info.count,
        }))
        .sort((a, b) => b.wearCount - a.wearCount),
      recentPreferenceChanges: store.signals.slice(0, 6).map((s) => ({
        preference: `${s.preferenceType}: ${s.preferenceValue}`,
        sentiment: s.sentiment,
        source: s.source,
        recordedAt: s.createdAt,
      })),
      monthlySummary: hasSufficientData
        ? `Across ${totalSignals} recorded signals this month, your wardrobe and wear logs lean toward minimal and Indo-western staples in neutral palettes.`
        : null,
    };
  },
};

const httpAnalyticsService: AnalyticsService = {
  async getWardrobeInsights() {
    return apiFetch<WardrobeInsightsReport>("/api/wardrobe/insights");
  },
  async listCalendarPlans() {
    return apiFetch<OutfitCalendarEntry[]>("/api/calendar");
  },
  async createCalendarPlan(input) {
    return apiFetch<OutfitCalendarEntry>("/api/calendar", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async updateCalendarPlan(input) {
    return apiFetch<OutfitCalendarEntry>("/api/calendar", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  async deleteCalendarPlan(id) {
    await apiFetch<{ deleted: boolean }>(
      `/api/calendar?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
  async listHistory(page = 1, pageSize = 15) {
    return apiFetch<PaginatedResult<OutfitHistoryEntry>>(
      `/api/history?page=${page}&pageSize=${pageSize}`
    );
  },
  async logWearEvent(input) {
    return apiFetch<OutfitHistoryEntry>("/api/history", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async getStyleEvolution() {
    return apiFetch<StyleEvolutionReport>("/api/style-evolution");
  },
};

export function getAnalyticsService(): AnalyticsService {
  return isMockModeEnabled() ? mockAnalyticsService : httpAnalyticsService;
}
