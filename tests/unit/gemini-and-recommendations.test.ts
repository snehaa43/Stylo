// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  analyzeClothingImageWithGemini,
  clearGeminiCacheForTest,
  generateChatReplyWithGemini,
  reasonOutfitsWithGemini,
  searchMatchingClothingOnWebWithGemini,
  setGeminiTransportForTest,
} from "@/lib/gemini/service";
import {
  buildCandidateCombinations,
  filterEligibleWardrobeItems,
} from "@/lib/recommendations/engine";
import { getWeatherSnapshot } from "@/lib/weather/provider";
import type { StyleProfile, WardrobeItem } from "@/types/domain";

const USER_ID = "user-a-uuid";

function makeFiveItemWardrobe(): WardrobeItem[] {
  return [
    {
      id: "item-1",
      userId: USER_ID,
      name: "Ivory Linen Shirt",
      category: "tops",
      subcategory: "shirt",
      color: "ivory",
      pattern: "solid",
      style: "minimal",
      fit: "relaxed",
      occasions: ["college", "office"],
      imagePath: "user-a-uuid/wardrobe/1.jpg",
      imageUrl: "https://signed.example/1.jpg",
      status: "available",
      isFavorite: true,
      price: 1800,
      currency: "INR",
      metadata: {},
      createdAt: "2026-12-01T00:00:00Z",
    },
    {
      id: "item-2",
      userId: USER_ID,
      name: "Black Cotton Kurti",
      category: "kurti",
      subcategory: "kurti",
      color: "black",
      pattern: "solid",
      style: "indo_western",
      fit: "regular",
      occasions: ["college", "traditional_day"],
      imagePath: "user-a-uuid/wardrobe/2.jpg",
      imageUrl: "https://signed.example/2.jpg",
      status: "available",
      isFavorite: false,
      price: 1200,
      currency: "INR",
      metadata: {},
      createdAt: "2026-12-02T00:00:00Z",
    },
    {
      id: "item-3",
      userId: USER_ID,
      name: "Indigo Straight Jeans",
      category: "bottoms",
      subcategory: "jeans",
      color: "indigo",
      pattern: "solid",
      style: "casual",
      fit: "regular",
      occasions: ["college", "casual"],
      imagePath: "user-a-uuid/wardrobe/3.jpg",
      imageUrl: "https://signed.example/3.jpg",
      status: "available",
      isFavorite: true,
      price: 2400,
      currency: "INR",
      metadata: {},
      createdAt: "2026-12-03T00:00:00Z",
    },
    {
      id: "item-4",
      userId: USER_ID,
      name: "Warm Beige Chinos",
      category: "bottoms",
      subcategory: "chinos",
      color: "beige",
      pattern: "solid",
      style: "smart_casual",
      fit: "tailored",
      occasions: ["college", "office"],
      imagePath: "user-a-uuid/wardrobe/4.jpg",
      imageUrl: "https://signed.example/4.jpg",
      status: "available",
      isFavorite: false,
      price: 2100,
      currency: "INR",
      metadata: {},
      createdAt: "2026-12-04T00:00:00Z",
    },
    {
      id: "item-5",
      userId: USER_ID,
      name: "White Sneakers",
      category: "footwear",
      subcategory: "sneakers",
      color: "white",
      pattern: "solid",
      style: "minimal",
      fit: "regular",
      occasions: ["college", "casual"],
      imagePath: "user-a-uuid/wardrobe/5.jpg",
      imageUrl: "https://signed.example/5.jpg",
      status: "available",
      isFavorite: true,
      price: 2900,
      currency: "INR",
      metadata: {},
      createdAt: "2026-12-05T00:00:00Z",
    },
  ];
}

const STYLE_PROFILE: StyleProfile = {
  id: "sp-1",
  userId: USER_ID,
  preferredStyles: ["minimal", "indo_western"],
  preferredColors: ["ivory", "black", "indigo"],
  preferredFits: ["relaxed", "regular"],
  dislikedStyles: ["neon"],
  comfortPreferences: ["breathable_fabrics"],
  summary: "Minimal and Indo-western everyday looks.",
  onboardingCompleted: true,
  updatedAt: "2026-12-10T00:00:00Z",
};

describe("PRD §13.1 acceptance test & mocked Gemini reliability", () => {
  beforeEach(() => {
    clearGeminiCacheForTest();
  });

  afterEach(() => {
    setGeminiTransportForTest(null);
  });

  it("PRD §13.1 acceptance: 5 uploaded items -> college outfit returns only valid owned & available items with explanations and original images", async () => {
    const wardrobe = makeFiveItemWardrobe();
    const eligible = filterEligibleWardrobeItems(wardrobe, USER_ID, STYLE_PROFILE);
    const candidates = buildCandidateCombinations(
      eligible,
      { occasion: "college", style: "minimal" },
      STYLE_PROFILE
    );

    setGeminiTransportForTest(async () => ({
      text: JSON.stringify({
        outfits: [
          {
            name: "Minimal College Look",
            itemIds: ["item-1", "item-3", "item-5"],
            occasion: "college",
            style: "minimal",
            explanation:
              "Ivory linen paired with indigo jeans and white sneakers is breathable and balanced for campus.",
            stylingTip: "Roll the sleeves slightly for a relaxed daytime fit.",
          },
        ],
      }),
    }));

    const res = await reasonOutfitsWithGemini({
      candidates,
      eligibleItems: eligible,
      context: { occasion: "college", style: "minimal" },
      styleProfile: STYLE_PROFILE,
      limit: 3,
    });

    expect(res.usedFallback).toBe(false);
    expect(res.outfits).toHaveLength(1);
    const ownedIds = new Set(wardrobe.map((w) => w.id));
    for (const id of res.outfits[0]!.itemIds) {
      expect(ownedIds.has(id)).toBe(true);
      const original = wardrobe.find((w) => w.id === id);
      expect(original?.imageUrl).toMatch(/^https:\/\/signed\.example\//);
    }
    expect(res.outfits[0]!.explanation.length).toBeGreaterThan(10);
  });

  it("rejects invented item IDs from Gemini and falls back cleanly to verified deterministic candidates", async () => {
    const wardrobe = makeFiveItemWardrobe();
    const eligible = filterEligibleWardrobeItems(wardrobe, USER_ID, STYLE_PROFILE);
    const candidates = buildCandidateCombinations(
      eligible,
      { occasion: "college" },
      STYLE_PROFILE
    );

    setGeminiTransportForTest(async () => ({
      text: JSON.stringify({
        outfits: [
          {
            name: "Hallucinated Look",
            itemIds: ["item-1", "invented-id-999"],
            occasion: "college",
            style: "minimal",
            explanation: "Contains a non-existent item ID.",
            stylingTip: "",
          },
        ],
      }),
    }));

    const res = await reasonOutfitsWithGemini({
      candidates,
      eligibleItems: eligible,
      context: { occasion: "college" },
      styleProfile: STYLE_PROFILE,
      limit: 2,
    });

    expect(res.usedFallback).toBe(true);
    expect(res.outfits.length).toBeGreaterThan(0);
    for (const outfit of res.outfits) {
      expect(outfit.itemIds).not.toContain("invented-id-999");
      for (const id of outfit.itemIds) {
        expect(eligible.some((e) => e.id === id)).toBe(true);
      }
    }
  });

  it("excludes unavailable, laundry, archived, and other users' items before reasoning", () => {
    const wardrobe = makeFiveItemWardrobe();
    wardrobe[0]!.status = "in_laundry";
    wardrobe[1]!.status = "archived";
    wardrobe.push({
      ...wardrobe[2]!,
      id: "other-user-item",
      userId: "user-b-uuid",
      status: "available",
    });

    const eligible = filterEligibleWardrobeItems(wardrobe, USER_ID, STYLE_PROFILE);
    const ids = eligible.map((e) => e.id);
    expect(ids).not.toContain("item-1");
    expect(ids).not.toContain("item-2");
    expect(ids).not.toContain("other-user-item");
  });

  it("handles malformed Gemini output and API timeouts with deterministic fallback", async () => {
    const wardrobe = makeFiveItemWardrobe();
    const eligible = filterEligibleWardrobeItems(wardrobe, USER_ID, STYLE_PROFILE);
    const candidates = buildCandidateCombinations(
      eligible,
      { occasion: "office" },
      STYLE_PROFILE
    );

    // 1. Malformed non-JSON output
    setGeminiTransportForTest(async () => ({ text: "NOT VALID JSON {{{" }));
    const malformedRes = await reasonOutfitsWithGemini({
      candidates,
      eligibleItems: eligible,
      context: { occasion: "office" },
      styleProfile: STYLE_PROFILE,
      limit: 2,
    });
    expect(malformedRes.usedFallback).toBe(true);
    expect(malformedRes.outfits.length).toBeGreaterThan(0);

    // 2. Timeout / transport error
    setGeminiTransportForTest(async () => {
      throw new Error("GEMINI_TIMEOUT");
    });
    const timeoutRes = await reasonOutfitsWithGemini({
      candidates,
      eligibleItems: eligible,
      context: { occasion: "office" },
      styleProfile: STYLE_PROFILE,
      limit: 2,
    });
    expect(timeoutRes.usedFallback).toBe(true);
    expect(timeoutRes.outfits.length).toBeGreaterThan(0);
  });

  it("handles empty wardrobe cleanly without invoking Gemini", async () => {
    const transportSpy = vi.fn();
    setGeminiTransportForTest(transportSpy);

    const res = await reasonOutfitsWithGemini({
      candidates: [],
      eligibleItems: [],
      context: { occasion: "college" },
      styleProfile: STYLE_PROFILE,
      limit: 3,
    });

    expect(res.outfits).toEqual([]);
    expect(transportSpy).not.toHaveBeenCalled();
  });

  it("gracefully degrades clothing image analysis on Gemini failure", async () => {
    setGeminiTransportForTest(async () => {
      throw new Error("UPSTREAM_503");
    });

    const result = await analyzeClothingImageWithGemini({
      mimeType: "image/jpeg",
      base64Data: "ZmFrZQ==",
      hintName: "Blue Kurta",
    });

    expect(result.isFallback).toBe(true);
    expect(result.confidence).toBe("low");
    expect(result.name).toBe("Blue Kurta");
  });

  it("never fabricates weather when WEATHER_API_KEY or location is missing", async () => {
    const prevKey = process.env.WEATHER_API_KEY;
    delete process.env.WEATHER_API_KEY;

    const snapshot = await getWeatherSnapshot({ location: "Bengaluru" });
    expect(snapshot.available).toBe(false);
    expect(snapshot.temperatureC).toBeNull();
    expect(snapshot.condition).toBeNull();
    expect(snapshot.reasonUnavailable).toContain("WEATHER_API_KEY");

    if (prevKey !== undefined) process.env.WEATHER_API_KEY = prevKey;
  });

  it("filters invented item IDs and normalizes suggestionKind in Stylo Chat", async () => {
    const wardrobe = makeFiveItemWardrobe();

    setGeminiTransportForTest(async () => ({
      text: JSON.stringify({
        reply:
          "Pair your Ivory Linen Shirt with Indigo Straight Jeans for an effortless college look.",
        referencedItemIds: ["item-1", "invented-id-999", "item-3"],
        suggestionKind: "Owned Wardrobe",
      }),
    }));

    const res = await generateChatReplyWithGemini({
      message: "What should I wear to college?",
      history: [],
      availableItems: wardrobe,
      styleProfile: STYLE_PROFILE,
    });

    expect(res.isFallback).toBeUndefined();
    expect(res.suggestionKind).toBe("owned_wardrobe");
    expect(res.referencedItems.map((i) => i.id)).toEqual(["item-1", "item-3"]);
    expect(res.reply).toContain("Ivory Linen Shirt");
  });

  it("gracefully falls back in Stylo Chat when Gemini fails", async () => {
    const wardrobe = makeFiveItemWardrobe();

    setGeminiTransportForTest(async () => {
      throw new Error("GEMINI_TIMEOUT");
    });

    const res = await generateChatReplyWithGemini({
      message: "How can I style my black kurti?",
      history: [],
      availableItems: wardrobe,
      styleProfile: STYLE_PROFILE,
    });

    expect(res.isFallback).toBe(true);
    expect(res.referencedItems.some((i) => i.id === "item-2")).toBe(true);
  });

  it("returns grounded web clothing recommendations and filters unowned item IDs in Smart Buy web search", async () => {
    const wardrobe = makeFiveItemWardrobe();

    setGeminiTransportForTest(async (req) => {
      expect(req.useGoogleSearch).toBe(true);
      return {
        text: JSON.stringify({
          summary: "Tailored warm layers that pair with your existing staples for Office.",
          items: [
            {
              title: "Warm Taupe Linen Blazer",
              category: "jacket",
              color: "taupe",
              style: "minimal",
              whyItMatches: "Polishes your Ivory Linen Shirt for office presentations.",
              pairsWithOwnedItemIds: ["item-1", "invented-item-404"],
              searchQuery: "warm taupe linen blazer office",
            },
          ],
        }),
        webSources: [
          {
            title: "Warm Taupe Linen Blazer — Editorial Guide",
            url: "https://example.com/taupe-linen-blazer",
          },
        ],
      };
    });

    const res = await searchMatchingClothingOnWebWithGemini({
      occasion: "Office",
      availableItems: wardrobe,
      styleProfile: STYLE_PROFILE,
    });

    expect(res.usedWebSearch).toBe(true);
    expect(res.isFallback).toBeUndefined();
    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.category).toBe("outerwear");
    expect(res.items[0]?.pairsWithOwned).toEqual(["Ivory Linen Shirt"]);
    expect(res.items[0]?.shopUrl).toContain("google.com/search?tbm=shop");
    expect(res.items[0]?.sourceUrl).toBe(
      "https://example.com/taupe-linen-blazer"
    );
    expect(res.webSources).toHaveLength(1);
  });

  it("falls back cleanly with occasion-matched clothing links when Smart Buy web search fails", async () => {
    const wardrobe = makeFiveItemWardrobe();

    setGeminiTransportForTest(async () => {
      throw new Error("GEMINI_TIMEOUT");
    });

    const res = await searchMatchingClothingOnWebWithGemini({
      occasion: "Festive / Wedding",
      availableItems: wardrobe,
      styleProfile: STYLE_PROFILE,
    });

    expect(res.isFallback).toBe(true);
    expect(res.usedWebSearch).toBe(false);
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items[0]?.shopUrl).toContain("google.com/search?tbm=shop");
  });
});
