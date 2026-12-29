import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type {
  OutfitFeedbackInput,
  RecommendOutfitsInput,
  RefineOutfitInput,
  SaveOutfitInput,
} from "@/lib/validations/stylist";
import type {
  MissingProductSuggestion,
  Outfit,
  PaginatedResult,
  WardrobeItem,
} from "@/types/domain";

export interface StylistRecommendResult {
  outfits: Outfit[];
  missingProducts?: MissingProductSuggestion[];
  usedFallback?: boolean;
  notice?: string;
}

export interface StylistService {
  recommend(input: RecommendOutfitsInput): Promise<StylistRecommendResult>;
  explain(outfitId: string): Promise<{ explanation: string; stylingTip: string }>;
  refine(input: RefineOutfitInput): Promise<Outfit>;
  listSavedOutfits(page?: number, pageSize?: number): Promise<PaginatedResult<Outfit>>;
  getOutfit(id: string): Promise<Outfit | null>;
  saveOutfit(input: SaveOutfitInput): Promise<Outfit>;
  toggleSaveOutfit(id: string, isSaved: boolean): Promise<Outfit>;
  deleteOutfit(id: string): Promise<void>;
  submitFeedback(input: OutfitFeedbackInput): Promise<void>;
}

function buildMockCombinations(
  available: WardrobeItem[],
  input: RecommendOutfitsInput
): Outfit[] {
  const tops = available.filter((i) =>
    ["tops", "kurta", "kurti", "indo_western"].includes(i.category)
  );
  const bottoms = available.filter((i) =>
    ["bottoms", "ethnic_bottoms"].includes(i.category)
  );
  const onePieces = available.filter((i) =>
    ["saree", "lehenga", "dresses"].includes(i.category)
  );
  const footwear = available.filter((i) => i.category === "footwear");

  const combos: { name: string; items: WardrobeItem[]; explanation: string; tip: string }[] = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      const items = footwear[0] ? [top, bottom, footwear[0]] : [top, bottom];
      combos.push({
        name: `${top.color.replaceAll("_", " ")} & ${bottom.color.replaceAll("_", " ")} ${input.occasion.replaceAll("_", " ")} look`.replace(
          /^\w/,
          (c) => c.toUpperCase()
        ),
        items,
        explanation: `Combines your available ${top.name} and ${bottom.name} to fit a ${input.occasion.replaceAll("_", " ")} setting${input.weatherOverride ? ` with ${input.weatherOverride}` : ""}${input.comfort ? ` prioritizing ${input.comfort}` : ""}.`,
        tip: "Adjust sleeves or footwear to suit your commute and temperature comfort.",
      });
    }
  }

  for (const piece of onePieces) {
    const items = footwear[0] ? [piece, footwear[0]] : [piece];
    combos.push({
      name: `${piece.name} for ${input.occasion.replaceAll("_", " ")}`,
      items,
      explanation: `Highlights your owned ${piece.name} as a cohesive single-piece option tailored for ${input.occasion.replaceAll("_", " ")}.`,
      tip: "Pair with lightweight accessories you already own to balance the silhouette.",
    });
  }

  const limit = input.count ?? 3;
  const now = new Date().toISOString();

  return combos.slice(0, limit).map((combo, idx) => {
    const outfitId = `outfit-gen-${Date.now()}-${idx}`;
    return {
      id: outfitId,
      userId: available[0]?.userId ?? "00000000-0000-4000-8000-000000000001",
      name: combo.name,
      occasion: input.occasion,
      style: input.style || "minimal",
      explanation: combo.explanation,
      stylingTip: combo.tip,
      contextUsed: {
        occasion: input.occasion,
        style: input.style || "minimal",
        weather: input.weatherOverride ?? null,
        weatherSource: input.weatherOverride ? "User override" : null,
        comfort: input.comfort ?? null,
        commute: input.commute ?? null,
        extraNotes: input.extraRequirements ?? null,
      },
      isSaved: false,
      items: combo.items.map((item, pos) => ({
        id: `${outfitId}-item-${pos}`,
        outfitId,
        wardrobeItemId: item.id,
        position: pos,
        item,
      })),
      feedback: null,
      createdAt: now,
    };
  });
}

const mockStylistService: StylistService = {
  async recommend(input) {
    const store = getMockStore();
    const available = store.wardrobe.filter((w) => w.status === "available");

    if (available.length < 2) {
      return {
        outfits: [],
        notice:
          "Add at least 2 available items to your wardrobe to generate combinations from your own clothes.",
      };
    }

    const generated = buildMockCombinations(available, input);
    for (const outfit of generated) {
      store.outfits.unshift(outfit);
    }

    return { outfits: generated };
  },

  async explain(outfitId) {
    const store = getMockStore();
    const outfit = store.outfits.find((o) => o.id === outfitId);
    if (!outfit) {
      throw new Error("Outfit not found.");
    }
    return {
      explanation: outfit.explanation,
      stylingTip:
        outfit.stylingTip ??
        "Keep proportions balanced and prioritize comfort for your schedule.",
    };
  },

  async refine(input) {
    const store = getMockStore();
    const idx = store.outfits.findIndex((o) => o.id === input.outfitId);
    if (idx === -1) {
      throw new Error("Outfit not found.");
    }
    const existing = store.outfits[idx]!;
    const available = store.wardrobe.filter((w) => w.status === "available");
    const updatedItems = [...existing.items];

    if (input.replaceItemId) {
      const targetPos = updatedItems.findIndex(
        (i) => i.wardrobeItemId === input.replaceItemId
      );
      if (targetPos !== -1) {
        const target = updatedItems[targetPos]!;
        const usedIds = new Set(updatedItems.map((i) => i.wardrobeItemId));
        const replacement =
          available.find(
            (w) => !usedIds.has(w.id) && w.category === target.item.category
          ) ?? available.find((w) => !usedIds.has(w.id));

        if (replacement) {
          updatedItems[targetPos] = {
            ...target,
            wardrobeItemId: replacement.id,
            item: replacement,
          };
        }
      }
    }

    const refined: Outfit = {
      ...existing,
      items: updatedItems,
      explanation: `${existing.explanation} Adjusted based on your note: "${input.instruction}".`,
      contextUsed: {
        ...existing.contextUsed,
        extraNotes: input.instruction,
      },
    };
    store.outfits[idx] = refined;
    return refined;
  },

  async listSavedOutfits(page = 1, pageSize = 12) {
    const store = getMockStore();
    const saved = store.outfits.filter((o) => o.isSaved);
    const start = (page - 1) * pageSize;
    const paged = saved.slice(start, start + pageSize);
    return {
      items: paged,
      page,
      pageSize,
      total: saved.length,
      hasMore: start + paged.length < saved.length,
    };
  },

  async getOutfit(id) {
    const store = getMockStore();
    return store.outfits.find((o) => o.id === id) ?? null;
  },

  async saveOutfit(input) {
    const store = getMockStore();
    const items = input.itemIds
      .map((itemId, pos) => {
        const found = store.wardrobe.find((w) => w.id === itemId);
        if (!found) return null;
        return {
          id: `oi-${Date.now()}-${pos}`,
          outfitId: "",
          wardrobeItemId: found.id,
          position: pos,
          item: found,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const outfitId = `outfit-${Date.now()}`;
    const saved: Outfit = {
      id: outfitId,
      userId: store.styleProfile.userId,
      name: input.name,
      occasion: input.occasion,
      style: input.style,
      explanation: input.explanation,
      stylingTip: input.stylingTip ?? null,
      contextUsed: { occasion: input.occasion, style: input.style },
      isSaved: true,
      items: items.map((i) => ({ ...i, outfitId })),
      feedback: null,
      createdAt: new Date().toISOString(),
    };
    store.outfits.unshift(saved);
    return saved;
  },

  async toggleSaveOutfit(id, isSaved) {
    const store = getMockStore();
    const outfit = store.outfits.find((o) => o.id === id);
    if (!outfit) throw new Error("Outfit not found.");
    outfit.isSaved = isSaved;
    return { ...outfit };
  },

  async deleteOutfit(id) {
    const store = getMockStore();
    store.outfits = store.outfits.filter((o) => o.id !== id);
  },

  async submitFeedback(input) {
    const store = getMockStore();
    const outfit = store.outfits.find((o) => o.id === input.outfitId);
    if (outfit && (input.feedbackType === "like" || input.feedbackType === "dislike")) {
      outfit.feedback = input.feedbackType;
    }
    store.feedback.unshift({
      id: `fb-${Date.now()}`,
      userId: store.styleProfile.userId,
      outfitId: input.outfitId,
      feedbackType: input.feedbackType,
      comment: input.comment ?? null,
      createdAt: new Date().toISOString(),
    });
    store.signals.unshift({
      id: `sig-${Date.now()}`,
      userId: store.styleProfile.userId,
      preferenceType: "outfit_feedback",
      preferenceValue: outfit?.style ?? input.outfitId,
      sentiment: input.feedbackType === "dislike" || input.feedbackType === "reject" ? "dislike" : "like",
      source: "stylist",
      createdAt: new Date().toISOString(),
    });
  },
};

const httpStylistService: StylistService = {
  async recommend(input) {
    return apiFetch<StylistRecommendResult>("/api/stylist/recommend", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async explain(outfitId) {
    return apiFetch<{ explanation: string; stylingTip: string }>(
      "/api/stylist/explain",
      {
        method: "POST",
        body: JSON.stringify({ outfitId }),
      }
    );
  },
  async refine(input) {
    return apiFetch<Outfit>("/api/stylist/refine", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async listSavedOutfits(page = 1, pageSize = 12) {
    return apiFetch<PaginatedResult<Outfit>>(
      `/api/outfits?saved=true&page=${page}&pageSize=${pageSize}`
    );
  },
  async getOutfit(id) {
    try {
      return await apiFetch<Outfit>(`/api/outfits/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  },
  async saveOutfit(input) {
    return apiFetch<Outfit>("/api/outfits", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async toggleSaveOutfit(id, isSaved) {
    return apiFetch<Outfit>(`/api/outfits/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ isSaved }),
    });
  },
  async deleteOutfit(id) {
    await apiFetch<{ deleted: boolean }>(
      `/api/outfits/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
  async submitFeedback(input) {
    await apiFetch<{ recorded: boolean }>("/api/feedback", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export function getStylistService(): StylistService {
  return isMockModeEnabled() ? mockStylistService : httpStylistService;
}
