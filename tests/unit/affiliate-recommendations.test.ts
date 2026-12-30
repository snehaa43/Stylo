// @vitest-environment node
import { readFileSync } from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AMAZON_AFFILIATE_DISCLOSURE,
  buildDeterministicMissingProducts,
  filterOutOwnedSuggestions,
  isValidAffiliateUrl,
  matchAffiliateProducts,
  sanitizeProductImageUrl,
  scoreAffiliateProduct,
} from "@/lib/affiliate/matcher";
import { resetRateLimitsForTest } from "@/lib/api/rate-limit";
import {
  clearGeminiCacheForTest,
  detectMissingProductsWithGemini,
  reasonOutfitsWithGemini,
  setGeminiTransportForTest,
} from "@/lib/gemini/service";
import { buildCandidateCombinations } from "@/lib/recommendations/engine";
import type {
  AffiliateProduct,
  MissingProductSuggestion,
  Outfit,
  StyleProfile,
  WardrobeItem,
} from "@/types/domain";

const requireApiUserMock = vi.fn();

vi.mock("@/lib/api/helpers", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/helpers")>(
    "@/lib/api/helpers"
  );
  return {
    ...actual,
    requireApiUser: (...args: unknown[]) => requireApiUserMock(...args),
  };
});

import { POST as affiliateRecommendPost } from "@/app/api/affiliate/recommend/route";
import { POST as affiliateClickPost } from "@/app/api/affiliate/click/route";

const USER_ID = "00000000-0000-4000-8000-0000000000aa";

function makeItem(overrides: Partial<WardrobeItem>): WardrobeItem {
  return {
    id: overrides.id ?? "item-1",
    userId: USER_ID,
    name: overrides.name ?? "Black Satin Top",
    category: overrides.category ?? "tops",
    subcategory: overrides.subcategory ?? "top",
    color: overrides.color ?? "black",
    pattern: "solid",
    style: overrides.style ?? "minimal",
    fit: "regular",
    occasions: overrides.occasions ?? ["party", "date"],
    imagePath: "user/1.jpg",
    imageUrl: "https://signed.example/1.jpg",
    status: overrides.status ?? "available",
    isFavorite: false,
    price: null,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-01T00:00:00Z",
  };
}

function makeProduct(overrides: Partial<AffiliateProduct>): AffiliateProduct {
  return {
    id: overrides.id ?? "11111111-1111-4111-8111-111111111111",
    name: overrides.name ?? "Minimal Black Block Heels",
    category: overrides.category ?? "footwear",
    color: overrides.color ?? "black",
    style: overrides.style ?? "minimal",
    keywords: overrides.keywords ?? ["block heels", "heels", "party", "evening"],
    imageUrl:
      overrides.imageUrl !== undefined
        ? overrides.imageUrl
        : "https://m.media-amazon.com/images/I/test-heels.jpg",
    affiliateUrl:
      overrides.affiliateUrl ?? "https://www.amazon.in/dp/B000000001?tag=stylo-21",
    isActive: overrides.isActive ?? true,
    createdAt: "2026-12-20T00:00:00Z",
  };
}

const STYLE_PROFILE: StyleProfile = {
  id: "sp-1",
  userId: USER_ID,
  preferredStyles: ["minimal", "classic"],
  preferredColors: ["black", "beige", "ivory"],
  preferredFits: ["relaxed", "tailored"],
  dislikedStyles: [],
  comfortPreferences: ["breathable_fabrics"],
  summary: "Minimal neutral wardrobe",
  onboardingCompleted: true,
  updatedAt: "2026-12-20T00:00:00Z",
};

describe("Amazon Affiliate Product Matching & Security", () => {
  beforeEach(() => {
    clearGeminiCacheForTest();
    resetRateLimitsForTest();
    vi.clearAllMocks();
  });

  afterEach(() => {
    setGeminiTransportForTest(null);
  });

  it("validates Amazon affiliate URLs strictly and rejects unsafe or non-Amazon URLs", () => {
    expect(isValidAffiliateUrl("https://www.amazon.in/dp/B012345678?tag=stylo-21")).toBe(true);
    expect(isValidAffiliateUrl("https://amazon.com/dp/B012345678?tag=stylo-20")).toBe(true);
    expect(isValidAffiliateUrl("https://amzn.to/3abcXYZ")).toBe(true);
    expect(isValidAffiliateUrl("https://amzn.in/d/12345")).toBe(true);
    expect(isValidAffiliateUrl("https://a.co/d/abcdef")).toBe(true);
    expect(isValidAffiliateUrl("https://link.amazon/A0eJSFTtZ")).toBe(true);

    // Invalid / unsafe URLs must be rejected
    expect(isValidAffiliateUrl("http://www.amazon.in/dp/B012345678")).toBe(false);
    expect(isValidAffiliateUrl("javascript:alert(1)")).toBe(false);
    expect(isValidAffiliateUrl("https://evil-amazon.example.com/dp/123")).toBe(false);
    expect(isValidAffiliateUrl("")).toBe(false);
    expect(isValidAffiliateUrl("not-a-url")).toBe(false);
  });

  it("sanitizes missing or invalid product image URLs gracefully", () => {
    expect(
      sanitizeProductImageUrl("https://m.media-amazon.com/images/I/abc.jpg")
    ).toBe("https://m.media-amazon.com/images/I/abc.jpg");
    expect(sanitizeProductImageUrl(null)).toBeNull();
    expect(sanitizeProductImageUrl("")).toBeNull();
    expect(sanitizeProductImageUrl("http://insecure.example/img.jpg")).toBeNull();
    expect(sanitizeProductImageUrl("javascript:alert(1)")).toBeNull();
  });

  it("excludes products already owned in the user wardrobe or already in the outfit", () => {
    const wardrobe = [
      makeItem({ id: "w1", name: "Black Satin Top", category: "tops", color: "black" }),
      makeItem({ id: "w2", name: "Beige Wide-Leg Trousers", category: "bottoms", color: "beige" }),
      makeItem({ id: "w3", name: "Black Block Heels", category: "footwear", subcategory: "heels", color: "black" }),
    ];
    const outfitItems = [wardrobe[0]!, wardrobe[1]!];

    const suggestions: MissingProductSuggestion[] = [
      {
        category: "footwear",
        product_name: "Black block heels",
        color: "black",
        style: "minimal",
        keywords: ["heels", "black"],
        reason: "Elevates wide-leg trousers.",
      },
      {
        category: "jewelry",
        product_name: "Minimal silver earrings",
        color: "silver",
        style: "minimal",
        keywords: ["earrings", "silver", "minimal"],
        reason: "Adds subtle polish.",
      },
      {
        category: "bags",
        product_name: "Small black handbag",
        color: "black",
        style: "minimal",
        keywords: ["handbag", "mini bag", "black"],
        reason: "Completes the evening silhouette.",
      },
    ];

    const filtered = filterOutOwnedSuggestions(suggestions, wardrobe, outfitItems);
    expect(filtered.map((s) => s.category)).toEqual(["jewelry", "bags"]);
  });

  it("matches active catalogue products with weighted scoring, max 3 per category, no duplicates, and skips inactive/invalid rows", () => {
    const suggestions: MissingProductSuggestion[] = [
      {
        category: "footwear",
        product_name: "Black block heels",
        color: "black",
        style: "minimal",
        keywords: ["block heels", "heels", "party"],
        reason: "Adds height and polish to wide-leg trousers.",
      },
      {
        category: "jewelry",
        product_name: "Minimal silver earrings",
        color: "silver",
        style: "minimal",
        keywords: ["silver", "earrings", "minimal"],
        reason: "Frames the neckline cleanly.",
      },
    ];

    const catalogue: AffiliateProduct[] = [
      makeProduct({ id: "p-heel-1", name: "Minimal Black Block Heels", color: "black", style: "minimal" }),
      makeProduct({ id: "p-heel-2", name: "Classic Black Strap Heels", color: "black", style: "classic", keywords: ["heels", "party"] }),
      makeProduct({ id: "p-heel-3", name: "Beige Block Heels", color: "beige", style: "minimal", keywords: ["block heels", "evening"] }),
      makeProduct({ id: "p-heel-4", name: "Black Wedge Sandals", color: "black", style: "casual", keywords: ["sandals"] }),
      makeProduct({ id: "p-inactive", name: "Inactive Black Block Heels", isActive: false }),
      makeProduct({ id: "p-bad-url", name: "Bad URL Heels", affiliateUrl: "http://not-amazon.example/1" }),
      makeProduct({
        id: "p-earring-1",
        name: "Minimal Silver Hoop Earrings",
        category: "jewelry",
        color: "silver",
        style: "minimal",
        keywords: ["silver", "earrings", "hoops", "minimal"],
        imageUrl: null,
      }),
    ];

    const result = matchAffiliateProducts({
      suggestions,
      catalogue,
      context: { occasion: "party", style: "minimal" },
      maxPerCategory: 3,
      maxTotalProducts: 6,
    });

    expect(result.groups).toHaveLength(2);
    // Max 3 products per category
    expect(result.groups[0]!.products).toHaveLength(3);
    expect(result.groups[0]!.products[0]!.id).toBe("p-heel-1");
    expect(result.groups[1]!.products).toHaveLength(1);
    // Missing product image handled cleanly as null
    expect(result.groups[1]!.products[0]!.imageUrl).toBeNull();
    // Inactive and invalid URL products never appear
    const ids = result.products.map((p) => p.id);
    expect(ids).not.toContain("p-inactive");
    expect(ids).not.toContain("p-bad-url");
    // No duplicate IDs
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("returns empty recommendations when no catalogue products match or catalogue is empty", () => {
    const suggestions: MissingProductSuggestion[] = [
      {
        category: "jewelry",
        product_name: "Gold jhumka earrings",
        color: "gold",
        style: "ethnic",
        keywords: ["jhumka", "earrings", "gold"],
        reason: "Balances traditional wear.",
      },
    ];

    // Empty catalogue
    expect(
      matchAffiliateProducts({
        suggestions,
        catalogue: [],
        context: { occasion: "wedding", style: "ethnic_traditional" },
      }).products
    ).toEqual([]);

    // Unrelated catalogue item (footwear only)
    const unrelated = [makeProduct({ id: "p-1", category: "footwear", name: "Running Sneakers", color: "neon", style: "athleisure", keywords: ["gym"] })];
    expect(scoreAffiliateProduct(suggestions[0]!, unrelated[0]!, { occasion: "wedding" })).toBe(0);
    expect(
      matchAffiliateProducts({
        suggestions,
        catalogue: unrelated,
        context: { occasion: "wedding", style: "ethnic_traditional" },
      }).products
    ).toEqual([]);
  });

  it("handles different outfit categories and occasions (ethnic wedding vs office formal)", () => {
    const ethnicOutfit = {
      occasion: "wedding",
      style: "ethnic_traditional",
      items: [
        {
          id: "oi-1",
          outfitId: "o-1",
          wardrobeItemId: "w-saree",
          position: 0,
          item: makeItem({
            id: "w-saree",
            name: "Maroon Silk Saree",
            category: "saree",
            color: "maroon",
            style: "ethnic_traditional",
            occasions: ["wedding", "festive"],
          }),
        },
      ],
    };

    const ethnicSuggestions = buildDeterministicMissingProducts({
      outfits: [ethnicOutfit],
      wardrobeItems: [ethnicOutfit.items[0]!.item],
      styleProfile: STYLE_PROFILE,
    });
    expect(ethnicSuggestions.some((s) => s.product_name.toLowerCase().includes("jutti"))).toBe(true);
    expect(ethnicSuggestions.some((s) => s.product_name.toLowerCase().includes("potli"))).toBe(true);

    const officeOutfit = {
      occasion: "office",
      style: "classic",
      items: [
        {
          id: "oi-2",
          outfitId: "o-2",
          wardrobeItemId: "w-shirt",
          position: 0,
          item: makeItem({
            id: "w-shirt",
            name: "Ivory Button-Down Shirt",
            category: "tops",
            color: "ivory",
            style: "classic",
            occasions: ["office"],
          }),
        },
      ],
    };
    const officeSuggestions = buildDeterministicMissingProducts({
      outfits: [officeOutfit],
      wardrobeItems: [officeOutfit.items[0]!.item],
      styleProfile: STYLE_PROFILE,
    });
    expect(officeSuggestions.some((s) => s.product_name.toLowerCase().includes("loafer"))).toBe(true);
  });

  it("curates distinct occasion-specific subsets instead of displaying the entire catalogue", () => {
    const eightItemCatalogue: AffiliateProduct[] = [
      makeProduct({
        id: "cat-sneakers",
        name: "Women Sneakers",
        category: "footwear",
        color: "",
        style: "casual",
        keywords: ["women", "sneakers", "shoes", "footwear", "casual", "college", "everyday", "minimal", "travel"],
        affiliateUrl: "https://link.amazon/A0eJSFTtZ",
      }),
      makeProduct({
        id: "cat-heels",
        name: "Women Heels",
        category: "footwear",
        color: "",
        style: "chic",
        keywords: ["women", "heels", "block heels", "footwear", "party", "date", "evening", "festive", "elegant"],
        affiliateUrl: "https://link.amazon/B05Jpw2pJ",
      }),
      makeProduct({
        id: "cat-mens-shoes",
        name: "Men Shoes",
        category: "footwear",
        color: "",
        style: "classic",
        keywords: ["men", "mens", "shoes", "loafers", "footwear", "office", "formal", "casual", "smart casual"],
        affiliateUrl: "https://link.amazon/B07qvFuhf",
      }),
      makeProduct({
        id: "cat-bag",
        name: "Women Bag",
        category: "bags",
        color: "",
        style: "minimal",
        keywords: ["women", "bag", "handbag", "tote", "shoulder bag", "crossbody", "everyday", "office", "college", "party"],
        affiliateUrl: "https://link.amazon/B0geI4hxP",
      }),
      makeProduct({
        id: "cat-watch",
        name: "Classic Watch",
        category: "watches",
        color: "",
        style: "classic",
        keywords: ["watch", "wristwatch", "timepiece", "classic", "minimal", "office", "college", "everyday", "formal"],
        affiliateUrl: "https://link.amazon/B0fFKmvds",
      }),
      makeProduct({
        id: "cat-earrings",
        name: "Minimal Earrings",
        category: "jewelry",
        color: "",
        style: "minimal",
        keywords: ["earrings", "earring", "jewelry", "jewellery", "minimal", "party", "date", "festive", "everyday"],
        affiliateUrl: "https://link.amazon/B0gqnc4vc",
      }),
      makeProduct({
        id: "cat-women-belt",
        name: "Women Belt",
        category: "belts",
        color: "",
        style: "minimal",
        keywords: ["women", "belt", "waist belt", "leather", "minimal", "smart casual", "office", "casual"],
        affiliateUrl: "https://link.amazon/B069NjqLw",
      }),
      makeProduct({
        id: "cat-classic-belt",
        name: "Classic Belt",
        category: "belts",
        color: "",
        style: "classic",
        keywords: ["belt", "classic", "leather", "office", "formal", "smart casual", "everyday"],
        affiliateUrl: "https://link.amazon/B0awWt6wA",
      }),
    ];

    const baseItems = [
      {
        id: "oi-1",
        outfitId: "o-1",
        wardrobeItemId: "w-1",
        position: 0,
        item: makeItem({ id: "w-1", name: "Black Satin Top", category: "tops", color: "black" }),
      },
    ];

    // Party look for female user -> Heels + Earrings + Bag (NOT sneakers, NOT men's shoes, NOT all 8!)
    const partySuggestions = buildDeterministicMissingProducts({
      outfits: [{ occasion: "party", style: "chic", items: baseItems }],
      wardrobeItems: [baseItems[0]!.item],
      styleProfile: STYLE_PROFILE,
      userGender: "female",
    });
    const partyMatched = matchAffiliateProducts({
      suggestions: partySuggestions,
      catalogue: eightItemCatalogue,
      context: { occasion: "party", style: "chic", userGender: "female" },
    });
    const partyIds = partyMatched.products.map((p) => p.id);
    expect(partyIds.length).toBeLessThanOrEqual(4);
    expect(partyIds).toContain("cat-heels");
    expect(partyIds).toContain("cat-earrings");
    expect(partyIds).not.toContain("cat-sneakers");
    expect(partyIds).not.toContain("cat-mens-shoes");

    // College look for female user -> Sneakers + Bag + Watch (NOT heels, NOT men's shoes!)
    const collegeSuggestions = buildDeterministicMissingProducts({
      outfits: [{ occasion: "college", style: "casual", items: baseItems }],
      wardrobeItems: [baseItems[0]!.item],
      styleProfile: STYLE_PROFILE,
      userGender: "female",
    });
    const collegeMatched = matchAffiliateProducts({
      suggestions: collegeSuggestions,
      catalogue: eightItemCatalogue,
      context: { occasion: "college", style: "casual", userGender: "female" },
    });
    const collegeIds = collegeMatched.products.map((p) => p.id);
    expect(collegeIds.length).toBeLessThanOrEqual(4);
    expect(collegeIds).toContain("cat-sneakers");
    expect(collegeIds).toContain("cat-watch");
    expect(collegeIds).not.toContain("cat-heels");
    expect(collegeIds).not.toContain("cat-mens-shoes");
    // Visibly different products between Party and College!
    expect(partyIds).not.toEqual(collegeIds);

    // Office look for male user -> Men Shoes + Classic Watch + Classic Belt (ZERO women's items!)
    const maleOfficeSuggestions = buildDeterministicMissingProducts({
      outfits: [{ occasion: "office", style: "classic", items: baseItems }],
      wardrobeItems: [baseItems[0]!.item],
      styleProfile: STYLE_PROFILE,
      userGender: "male",
    });
    const maleOfficeMatched = matchAffiliateProducts({
      suggestions: maleOfficeSuggestions,
      catalogue: eightItemCatalogue,
      context: { occasion: "office", style: "classic", userGender: "male" },
    });
    const maleIds = maleOfficeMatched.products.map((p) => p.id);
    expect(maleIds).toContain("cat-mens-shoes");
    expect(maleIds).toContain("cat-watch");
    expect(maleIds).toContain("cat-classic-belt");
    expect(maleIds).not.toContain("cat-heels");
    expect(maleIds).not.toContain("cat-bag");
    expect(maleIds).not.toContain("cat-women-belt");
  });

  it("extracts missingProducts in the same single Gemini outfit-generation call and falls back cleanly on Gemini failure", async () => {
    const top = makeItem({ id: "t-1", name: "Black Satin Top", category: "tops", color: "black" });
    const bottom = makeItem({ id: "b-1", name: "Beige Wide-Leg Trousers", category: "bottoms", color: "beige" });
    const wardrobe = [top, bottom];
    const context = { occasion: "party", style: "minimal" };
    const candidates = buildCandidateCombinations(wardrobe, context, STYLE_PROFILE);

    const transportMock = vi.fn(async () => ({
      text: JSON.stringify({
        outfits: [
          {
            name: "Evening Satin Contrast",
            itemIds: ["t-1", "b-1"],
            occasion: "party",
            style: "minimal",
            explanation: "Balances sleek black satin with relaxed beige wide-leg drape.",
            stylingTip: "Keep accessories structured and minimal.",
          },
        ],
        missingProducts: [
          {
            category: "footwear",
            product_name: "Black block heels",
            color: "black",
            style: "minimal",
            keywords: ["heels", "block heels", "party"],
            reason: "Anchors the wide-leg trousers cleanly.",
          },
          {
            category: "bags",
            product_name: "Small black handbag",
            color: "black",
            style: "minimal",
            keywords: ["handbag", "mini bag", "evening"],
            reason: "Repeats the top tone for visual cohesion.",
          },
        ],
      }),
    }));
    setGeminiTransportForTest(transportMock);

    const res = await reasonOutfitsWithGemini({
      candidates,
      eligibleItems: wardrobe,
      allWardrobeItems: wardrobe,
      context,
      styleProfile: STYLE_PROFILE,
      limit: 2,
    });

    expect(res.usedFallback).toBe(false);
    expect(transportMock).toHaveBeenCalledTimes(1);
    expect(res.outfits).toHaveLength(1);
    expect(res.missingProducts).toHaveLength(2);
    expect(res.missingProducts[0]!.product_name).toBe("Black block heels");

    // Gemini API failure -> graceful deterministic fallback without throwing
    clearGeminiCacheForTest();
    setGeminiTransportForTest(async () => {
      throw new Error("GEMINI_TIMEOUT");
    });

    const outfitObj: Outfit = {
      id: "o-fb",
      userId: USER_ID,
      name: "Evening Satin Contrast",
      occasion: "party",
      style: "minimal",
      explanation: "Test",
      stylingTip: null,
      contextUsed: { occasion: "party", style: "minimal" },
      isSaved: false,
      items: [
        { id: "oi-1", outfitId: "o-fb", wardrobeItemId: "t-1", position: 0, item: top },
        { id: "oi-2", outfitId: "o-fb", wardrobeItemId: "b-1", position: 1, item: bottom },
      ],
      createdAt: "2026-12-20T00:00:00Z",
    };

    const fallback = await detectMissingProductsWithGemini({
      outfits: [outfitObj],
      wardrobeItems: wardrobe,
      styleProfile: STYLE_PROFILE,
      occasion: "party",
      style: "minimal",
    });

    expect(fallback.usedFallback).toBe(true);
    expect(fallback.missingProducts.length).toBeGreaterThan(0);
    expect(fallback.missingProducts.length).toBeLessThanOrEqual(5);
  });

  it("handles POST /api/affiliate/recommend for normal matches, empty catalogue, and Supabase failure", async () => {
    const productRow = {
      id: "22222222-2222-4222-8222-222222222222",
      name: "Small Black Structured Handbag",
      category: "bags",
      color: "black",
      style: "minimal",
      keywords: ["handbag", "mini bag", "black", "party"],
      image_url: "https://m.media-amazon.com/images/I/bag.jpg",
      affiliate_url: "https://www.amazon.in/dp/B099999999?tag=stylo-21",
      is_active: true,
      created_at: "2026-12-28T00:00:00Z",
      updated_at: "2026-12-28T00:00:00Z",
    };

    const outfitRow = {
      id: "outfit-1",
      user_id: USER_ID,
      name: "Evening Satin Look",
      occasion: "party",
      style: "minimal",
      explanation: "Clean contrast.",
      styling_tip: null,
      context_used: {
        occasion: "party",
        style: "minimal",
        missingProducts: [
          {
            category: "bags",
            product_name: "Small black handbag",
            color: "black",
            style: "minimal",
            keywords: ["handbag", "black", "party"],
            reason: "Complements the black satin top.",
          },
        ],
      },
      is_saved: false,
      created_at: "2026-12-28T00:00:00Z",
    };

    function createMockSupabase(opts: {
      products?: unknown[];
      productsError?: { code: string; message: string } | null;
      clickError?: { message: string } | null;
    }) {
      return {
        from(table: string) {
          if (table === "outfits") {
            return {
              select: () => ({
                eq: () => ({
                  in: async () => ({ data: [outfitRow], error: null }),
                }),
              }),
            };
          }
          if (table === "wardrobe_items") {
            return {
              select: () => ({
                eq: async () => ({ data: [], error: null }),
                in: async () => ({ data: [], error: null }),
              }),
            };
          }
          if (table === "style_profiles" || table === "profiles") {
            return {
              select: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: null, error: null }),
                }),
              }),
            };
          }
          if (table === "affiliate_products") {
            return {
              select: () => ({
                eq: () => ({
                  order: () => ({
                    limit: async () => ({
                      data: opts.productsError ? null : (opts.products ?? []),
                      error: opts.productsError ?? null,
                    }),
                  }),
                }),
              }),
            };
          }
          if (table === "outfit_items" || table === "outfit_feedback") {
            return {
              select: () => ({
                in: () => ({
                  order: async () => ({ data: [], error: null }),
                }),
              }),
            };
          }
          if (table === "affiliate_clicks") {
            return {
              insert: async () => ({ error: opts.clickError ?? null }),
            };
          }
          throw new Error(`Unexpected table ${table}`);
        },
        storage: {
          from: () => ({
            createSignedUrls: async () => ({ data: [], error: null }),
          }),
        },
      };
    }

    // 1. Normal match (reuses persisted missingProducts -> 0 Gemini calls!)
    const geminiSpy = vi.fn();
    setGeminiTransportForTest(geminiSpy);
    requireApiUserMock.mockResolvedValue({
      ctx: {
        user: { id: USER_ID },
        supabase: createMockSupabase({ products: [productRow] }),
      },
    });

    const req1 = new NextRequest("http://localhost:3000/api/affiliate/recommend", {
      method: "POST",
      body: JSON.stringify({ outfitIds: ["outfit-1"], occasion: "party", style: "minimal" }),
    });
    const res1 = await affiliateRecommendPost(req1);
    expect(res1.status).toBe(200);
    const json1 = await res1.json();
    expect(json1.ok).toBe(true);
    expect(json1.data.products).toHaveLength(1);
    expect(json1.data.products[0].affiliateUrl).toBe(productRow.affiliate_url);
    expect(json1.data.disclosure).toBe(AMAZON_AFFILIATE_DISCLOSURE);
    expect(geminiSpy).not.toHaveBeenCalled();

    // 2. Empty catalogue -> graceful empty response
    requireApiUserMock.mockResolvedValue({
      ctx: {
        user: { id: USER_ID },
        supabase: createMockSupabase({ products: [] }),
      },
    });
    const req2 = new NextRequest("http://localhost:3000/api/affiliate/recommend", {
      method: "POST",
      body: JSON.stringify({ outfitIds: ["outfit-1"] }),
    });
    const res2 = await affiliateRecommendPost(req2);
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.data.products).toEqual([]);

    // 3. Supabase query failure -> graceful fallback (200 empty, does not crash outfit page)
    requireApiUserMock.mockResolvedValue({
      ctx: {
        user: { id: USER_ID },
        supabase: createMockSupabase({
          productsError: { code: "42P01", message: "relation does not exist" },
        }),
      },
    });
    const req3 = new NextRequest("http://localhost:3000/api/affiliate/recommend", {
      method: "POST",
      body: JSON.stringify({ outfitIds: ["outfit-1"] }),
    });
    const res3 = await affiliateRecommendPost(req3);
    expect(res3.status).toBe(200);
    const json3 = await res3.json();
    expect(json3.data.products).toEqual([]);
    expect(json3.data.usedFallback).toBe(true);

    // 4. Click tracking endpoint records non-PII click cleanly
    requireApiUserMock.mockResolvedValue({
      ctx: {
        user: { id: USER_ID },
        supabase: createMockSupabase({ products: [productRow] }),
      },
    });
    const clickReq = new NextRequest("http://localhost:3000/api/affiliate/click", {
      method: "POST",
      body: JSON.stringify({
        productId: productRow.id,
        matchedCategory: "bags",
        occasion: "party",
      }),
    });
    const clickRes = await affiliateClickPost(clickReq);
    expect(clickRes.status).toBe(200);
    expect((await clickRes.json()).data.recorded).toBe(true);
  });

  it("defines Supabase affiliate_products migration with RLS allowing read of active products only", () => {
    const sqlPath = path.resolve(
      process.cwd(),
      "supabase/migrations/20261229000001_create_affiliate_products.sql"
    );
    const sql = readFileSync(sqlPath, "utf-8");

    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS public\.affiliate_products/i);
    expect(sql).toMatch(/ALTER TABLE public\.affiliate_products ENABLE ROW LEVEL SECURITY/i);
    expect(sql).toMatch(/FOR SELECT[\s\S]*USING\s*\(is_active\s*=\s*TRUE\)/i);
    expect(sql).not.toMatch(/ON public\.affiliate_products[^;]*FOR (INSERT|UPDATE|DELETE)/i);
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS public\.affiliate_clicks/i);
    expect(sql).toMatch(/ALTER TABLE public\.affiliate_clicks ENABLE ROW LEVEL SECURITY/i);
  });
});
