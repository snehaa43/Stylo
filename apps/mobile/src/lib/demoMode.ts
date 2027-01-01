import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { User } from "@supabase/supabase-js";
import {
  WARDROBE_CATEGORY_LABELS,
  type ChatMessage,
  type ChatSession,
  type ClothingAnalysisResult,
  type Outfit,
  type OutfitCalendarEntry,
  type OutfitCheckResult,
  type OutfitRescueResult,
  type ProfileData,
  type ShoppingDecision,
  type ShoppingItem,
  type StyleDnaQuestionnairePayload,
  type StyleProfile,
  type WardrobeCategory,
  type WardrobeInsightsReport,
  type WardrobeItem,
  type WeatherSnapshot,
} from "@stylo/shared";

const DEMO_STORAGE_KEY = "stylo_mobile_demo_mode";
const DEMO_USER_ID = "00000000-0000-4000-8000-00000000d3a0";

let activeDemoMode = false;

export function isMobileDemoModeActive(): boolean {
  return activeDemoMode;
}

export function setMobileDemoModeActive(active: boolean): void {
  activeDemoMode = active;
}

export async function getPersistedDemoMode(): Promise<boolean> {
  try {
    if (Platform.OS === "web") {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(DEMO_STORAGE_KEY) === "1"
        : false;
    }
    return (await SecureStore.getItemAsync(DEMO_STORAGE_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function persistDemoMode(active: boolean): Promise<void> {
  activeDemoMode = active;
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        if (active) localStorage.setItem(DEMO_STORAGE_KEY, "1");
        else localStorage.removeItem(DEMO_STORAGE_KEY);
      }
      return;
    }
    if (active) {
      await SecureStore.setItemAsync(DEMO_STORAGE_KEY, "1");
    } else {
      await SecureStore.deleteItemAsync(DEMO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors; in-memory state remains active for the session
  }
}

export const DEMO_MOBILE_USER = {
  id: DEMO_USER_ID,
  email: "demo@stylo.local",
  aud: "authenticated",
  role: "authenticated",
  app_metadata: { provider: "demo", providers: ["demo"] },
  user_metadata: { full_name: "Aanya Sharma", name: "Aanya Sharma" },
  created_at: "2026-01-15T09:00:00.000Z",
} as unknown as User;

const INITIAL_DEMO_PROFILE: ProfileData = {
  id: DEMO_USER_ID,
  name: "Aanya Sharma",
  age: 23,
  city: "Mumbai",
  gender: "Female",
  referral_source: "Demo Mode",
  updated_at: "2026-12-30T10:00:00.000Z",
};

const INITIAL_WARDROBE: WardrobeItem[] = [
  {
    id: "demo-item-1",
    userId: DEMO_USER_ID,
    name: "Ivory Relaxed Linen Shirt",
    category: "tops",
    subcategory: "Button-down shirt",
    color: "ivory",
    pattern: "solid",
    style: "minimal",
    fit: "relaxed",
    occasions: ["college", "office", "casual", "travel"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: true,
    price: 1899,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "demo-item-2",
    userId: DEMO_USER_ID,
    name: "Sand Wide-Leg Tailored Trousers",
    category: "bottoms",
    subcategory: "Tailored trousers",
    color: "beige",
    pattern: "solid",
    style: "old_money",
    fit: "relaxed",
    occasions: ["office", "college", "date", "smart_casual"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: true,
    price: 2499,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-11T10:00:00.000Z",
  },
  {
    id: "demo-item-3",
    userId: DEMO_USER_ID,
    name: "Espresso Ribbed Knit Tank",
    category: "tops",
    subcategory: "Knit top",
    color: "brown",
    pattern: "solid",
    style: "chic",
    fit: "fitted",
    occasions: ["casual", "date", "party", "college"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: false,
    price: 1299,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    id: "demo-item-4",
    userId: DEMO_USER_ID,
    name: "Indigo Straight-Leg Denim",
    category: "bottoms",
    subcategory: "Straight jeans",
    color: "indigo",
    pattern: "solid",
    style: "casual",
    fit: "relaxed",
    occasions: ["college", "casual", "travel"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: false,
    price: 2799,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-14T10:00:00.000Z",
  },
  {
    id: "demo-item-5",
    userId: DEMO_USER_ID,
    name: "Olive Utility Overshirt",
    category: "outerwear",
    subcategory: "Overshirt",
    color: "olive",
    pattern: "solid",
    style: "smart_casual",
    fit: "oversized",
    occasions: ["college", "casual", "travel"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: true,
    price: 2999,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-16T10:00:00.000Z",
  },
  {
    id: "demo-item-6",
    userId: DEMO_USER_ID,
    name: "Clean White Leather Sneakers",
    category: "footwear",
    subcategory: "Low-top sneakers",
    color: "white",
    pattern: "solid",
    style: "minimal",
    fit: "regular",
    occasions: ["college", "casual", "travel", "office"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: true,
    price: 3499,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "demo-item-7",
    userId: DEMO_USER_ID,
    name: "Espresso Leather Tote Bag",
    category: "accessories",
    subcategory: "Tote bag",
    color: "brown",
    pattern: "solid",
    style: "old_money",
    fit: "structured",
    occasions: ["college", "office", "casual", "travel"],
    imagePath: "",
    imageUrl: "",
    status: "available",
    isFavorite: false,
    price: 3199,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-19T10:00:00.000Z",
  },
  {
    id: "demo-item-8",
    userId: DEMO_USER_ID,
    name: "Charcoal Embroidered Cotton Kurti",
    category: "kurti",
    subcategory: "Straight kurti",
    color: "charcoal",
    pattern: "embroidered",
    style: "ethnic",
    fit: "relaxed",
    occasions: ["college", "festive", "traditional_day"],
    imagePath: "",
    imageUrl: "",
    status: "in_laundry",
    isFavorite: false,
    price: 1699,
    currency: "INR",
    metadata: {},
    createdAt: "2026-12-20T10:00:00.000Z",
  },
];

function buildOutfit(
  id: string,
  name: string,
  occasion: string,
  style: string,
  explanation: string,
  stylingTip: string,
  items: WardrobeItem[],
  isSaved = false
): Outfit {
  return {
    id,
    userId: DEMO_USER_ID,
    name,
    occasion,
    style,
    explanation,
    stylingTip,
    contextUsed: {
      occasion,
      style,
      weather: "27°C, warm & breezy",
      weatherSource: "Demo Mode",
    },
    isSaved,
    items: items.map((item, idx) => ({
      id: `${id}-oi-${idx}`,
      outfitId: id,
      wardrobeItemId: item.id,
      position: idx,
      item,
    })),
    feedback: null,
    createdAt: "2026-12-29T09:00:00.000Z",
  };
}

let demoProfile: ProfileData = { ...INITIAL_DEMO_PROFILE };
let demoWardrobe: WardrobeItem[] = [...INITIAL_WARDROBE];
let demoOutfits: Outfit[] = [
  buildOutfit(
    "demo-outfit-1",
    "Warm Ivory Campus Minimal",
    "college",
    "minimal",
    "Pairs your breathable Ivory Relaxed Linen Shirt with Sand Wide-Leg Tailored Trousers and Clean White Leather Sneakers for a polished, all-day look.",
    "Half-tuck the linen shirt at the waist and roll the cuffs twice to keep the relaxed proportions sharp.",
    [INITIAL_WARDROBE[0]!, INITIAL_WARDROBE[1]!, INITIAL_WARDROBE[5]!],
    true
  ),
  buildOutfit(
    "demo-outfit-2",
    "Espresso & Denim Layered Ease",
    "casual",
    "smart_casual",
    "Balances your fitted Espresso Ribbed Knit Tank with Indigo Straight-Leg Denim and the Olive Utility Overshirt worn open.",
    "Leave the overshirt unbuttoned and carry the Espresso Leather Tote Bag to echo the top's warm tone.",
    [INITIAL_WARDROBE[2]!, INITIAL_WARDROBE[3]!, INITIAL_WARDROBE[4]!, INITIAL_WARDROBE[6]!],
    true
  ),
];

let demoStyleProfile: StyleProfile = {
  id: "demo-style-profile-1",
  userId: DEMO_USER_ID,
  preferredStyles: ["Minimalist", "Old Money", "Smart Casual"],
  preferredColors: ["Ivory", "Sand", "Espresso", "Olive", "Indigo"],
  preferredFits: ["Relaxed", "Tailored"],
  dislikedStyles: [],
  comfortPreferences: ["Breathable natural fabrics", "Easy movement"],
  summary:
    "Refined everyday minimalism anchored in warm neutrals, relaxed tailoring, and versatile capsule layers.",
  onboardingCompleted: true,
  questionnaireResponses: {
    questionnaireVersion: "1.0",
    responses: {
      fashionAesthetic: "MINIMALIST",
      colourPreference: "NEUTRAL",
      clothingFit: "RELAXED",
      lifestyle: "COLLEGE_STUDENT",
      stylingPriority: "COMFORT",
      experimentationLevel: "OCCASIONAL",
      outfitPreference: "SHIRTS_AND_TROUSERS",
      inspirationSource: "PINTEREST",
      trendApproach: "BALANCED",
      primaryGoal: "WARDROBE_STYLING",
    },
  },
  questionnaireAnalysis: {
    primaryAesthetic: {
      title: "Warm Editorial Minimalist",
      description:
        "You gravitate toward clean silhouettes, refined neutral tones, and relaxed tailoring that feels effortless from campus mornings to evening plans.",
    },
    secondaryInfluences: [
      "Quiet Old Money tailoring",
      "Pinterest capsule curation",
      "Balanced timeless-meets-modern layering",
    ],
    preferredColourPalette: {
      paletteName: "Warm Ivory & Espresso Neutrals",
      shades: ["Ivory", "Sand Beige", "Espresso Brown", "Warm Olive", "Soft White"],
      guidance:
        "Anchor outfits in light neutrals like ivory and sand, then ground them with rich espresso leather or muted olive layers.",
    },
    preferredSilhouettes: {
      fitFocus: "Relaxed Tailoring",
      shapes: ["Wide-leg trousers", "Relaxed linen shirts", "Fitted knit base layers"],
      guidance:
        "Balance one relaxed piece with one cleaner or subtly fitted element so every outfit looks intentional without feeling restrictive.",
    },
    fashionPersonality: {
      archetype: "The Quiet Curator",
      summary:
        "You value comfort and clarity over loud logos, letting texture, tone-on-tone colour, and crisp proportions do the talking.",
    },
    stylingStrengths: [
      "Effortless tonal neutral dressing across seasons",
      "High re-wear versatility across shirts, trousers, and layers",
      "Polished comfort suited for full campus or workday schedules",
      "Intentional layering that transitions smoothly from day to evening",
    ],
    outfitRecommendations: [
      {
        title: "Linen & Tailored Neutrals",
        occasion: "College / Everyday",
        description:
          "Pair an ivory relaxed shirt with sand wide-leg trousers, clean white sneakers, and a structured brown tote.",
      },
      {
        title: "Tonal Knit & Utility Layer",
        occasion: "Casual Outing",
        description:
          "Style a fitted espresso ribbed top over straight denim with an open olive overshirt for relaxed dimension.",
      },
    ],
    overallSummary:
      "A calm, versatile wardrobe built around warm neutrals, comfortable tailoring, and repeatable daily formulas.",
    generatedAt: "2026-12-28T10:00:00.000Z",
    source: "fallback",
  },
  updatedAt: "2026-12-28T10:00:00.000Z",
};

let demoChatSessions: ChatSession[] = [
  {
    id: "demo-chat-1",
    userId: DEMO_USER_ID,
    title: "College outfit ideas",
    createdAt: "2026-12-29T08:30:00.000Z",
  },
];

let demoChatMessages: Record<string, ChatMessage[]> = {
  "demo-chat-1": [
    {
      id: "demo-msg-1",
      sessionId: "demo-chat-1",
      role: "user",
      content: "What can I wear for college today from my wardrobe?",
      createdAt: "2026-12-29T08:30:05.000Z",
    },
    {
      id: "demo-msg-2",
      sessionId: "demo-chat-1",
      role: "assistant",
      content:
        "Try your Ivory Relaxed Linen Shirt tucked softly into your Sand Wide-Leg Tailored Trousers, finished with Clean White Leather Sneakers and the Espresso Leather Tote Bag. It stays breathable in warm weather while matching your Warm Editorial Minimalist Style DNA.",
      referencedItems: [INITIAL_WARDROBE[0]!, INITIAL_WARDROBE[1]!, INITIAL_WARDROBE[5]!],
      suggestionKind: "owned_wardrobe",
      createdAt: "2026-12-29T08:30:10.000Z",
    },
  ],
};

let demoCalendar: OutfitCalendarEntry[] = [
  {
    id: "demo-cal-1",
    userId: DEMO_USER_ID,
    outfitId: "demo-outfit-1",
    outfit: demoOutfits[0] ?? null,
    plannedDate: "2026-12-31",
    occasion: "college",
    status: "planned",
    notes: "Presentation morning — keep it crisp and comfortable.",
    createdAt: "2026-12-29T12:00:00.000Z",
  },
];

let demoShoppingItems: ShoppingItem[] = [
  {
    id: "demo-shop-1",
    userId: DEMO_USER_ID,
    name: "Camel Tailored Blazer",
    imagePath: "",
    imageUrl: "",
    price: 3899,
    currency: "INR",
    status: "wishlist",
    createdAt: "2026-12-27T11:00:00.000Z",
    report: {
      productName: "Camel Tailored Blazer",
      detectedAttributes: {
        category: "outerwear",
        color: "camel",
        pattern: "solid",
        style: "old_money",
      },
      possibleDuplicates: [],
      estimatedCombinationsUnlocked: 6,
      combinationExamples: [
        "Camel Tailored Blazer + Espresso Ribbed Knit Tank + Sand Wide-Leg Tailored Trousers",
        "Camel Tailored Blazer + Ivory Relaxed Linen Shirt + Indigo Straight-Leg Denim",
      ],
      budgetAssessment: {
        userBudget: 4500,
        itemPrice: 3899,
        currency: "INR",
        withinBudget: true,
        summary: "Within your target outerwear budget with zero closet overlap.",
      },
      reasoning:
        "Adds a structured warm-neutral third layer that pairs effortlessly with both your tailored trousers and straight denim.",
      disclaimer: "Demo evaluation based on sample wardrobe items.",
      isFallback: true,
    },
  },
];

export function getDemoProfile(): ProfileData {
  return { ...demoProfile };
}

export function updateDemoProfile(
  patch: Partial<Omit<ProfileData, "id" | "updated_at">>
): ProfileData {
  demoProfile = {
    ...demoProfile,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return { ...demoProfile };
}

export function resetDemoStore(): void {
  demoProfile = { ...INITIAL_DEMO_PROFILE };
  demoWardrobe = [...INITIAL_WARDROBE];
}

function buildDemoInsights(): WardrobeInsightsReport {
  const available = demoWardrobe.filter((i) => i.status === "available");
  const catCounts = new Map<WardrobeCategory, number>();
  const colorCounts = new Map<string, number>();

  for (const item of demoWardrobe) {
    catCounts.set(item.category, (catCounts.get(item.category) ?? 0) + 1);
    colorCounts.set(item.color, (colorCounts.get(item.color) ?? 0) + 1);
  }

  const tops = available.filter((i) => i.category === "tops").length;
  const bottoms = available.filter((i) => i.category === "bottoms").length;

  return {
    totalItems: demoWardrobe.length,
    availableItems: available.length,
    recordedWearEvents: 6,
    categoryDistribution: Array.from(catCounts.entries()).map(([category, count]) => ({
      category,
      label: WARDROBE_CATEGORY_LABELS[category],
      count,
    })),
    colorDistribution: Array.from(colorCounts.entries()).map(([color, count]) => ({
      color,
      count,
    })),
    mostWorn: [
      { item: demoWardrobe[0]!, wearCount: 3 },
      { item: demoWardrobe[5]!, wearCount: 3 },
    ],
    leastWorn: [{ item: demoWardrobe[7]!, wearCount: 0 }],
    unusedRecently: demoWardrobe.slice(-2),
    estimatedCombinations: Math.max(4, tops * bottoms * 3),
    wardrobeGaps: [
      {
        category: "Structured Outerwear",
        evidence: "You have 1 casual overshirt and no formal blazer yet.",
        impact: "Adding a tailored neutral blazer unlocks instant office & evening combinations.",
      },
    ],
    costPerWear: [
      {
        item: demoWardrobe[0]!,
        price: 1899,
        currency: "INR",
        wearCount: 3,
        costPerWear: 633,
      },
    ],
    dataHonestyNote: "Demo Mode — showing realistic sample wardrobe analytics.",
  };
}

export async function handleMobileDemoApi<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    formData?: FormData;
  } = {}
): Promise<T> {
  const method = options.method ?? "GET";
  const [pathname = "", queryString = ""] = path.split("?");
  const params = new URLSearchParams(queryString);
  const body = (options.body ?? {}) as Record<string, unknown>;

  // Weather
  if (pathname === "/api/weather") {
    const loc = params.get("location") || demoProfile.city || "Mumbai";
    const snap: WeatherSnapshot = {
      available: true,
      locationLabel: loc,
      temperatureC: 27,
      condition: "Warm & partly cloudy",
      humidityPct: 58,
      source: "Demo Weather",
      observedAt: new Date().toISOString(),
    };
    return snap as T;
  }

  // Wardrobe Insights
  if (pathname === "/api/wardrobe/insights") {
    return buildDemoInsights() as T;
  }

  // Wardrobe Analyze
  if (pathname === "/api/wardrobe/analyze" && method === "POST") {
    const result: ClothingAnalysisResult = {
      name: "Soft Cream Cotton Top",
      category: "tops",
      subcategory: "Casual top",
      color: "cream",
      pattern: "solid",
      style: "minimal",
      fit: "relaxed",
      occasions: ["college", "casual"],
      confidence: "high",
      confidenceNote: "Demo mode auto-fill — feel free to edit any field before saving.",
      imagePath: "",
      imageUrl: "",
      isFallback: true,
    };
    return result as T;
  }

  // Wardrobe collection
  if (pathname === "/api/wardrobe") {
    if (method === "GET") {
      const cat = params.get("category");
      const search = params.get("search")?.trim().toLowerCase();
      let items = [...demoWardrobe];
      if (cat && cat !== "all") {
        items = items.filter((i) => i.category === cat);
      }
      if (search) {
        items = items.filter(
          (i) =>
            i.name.toLowerCase().includes(search) ||
            i.color.toLowerCase().includes(search) ||
            (i.style ?? "").toLowerCase().includes(search)
        );
      }
      return { items } as T;
    }

    if (method === "POST") {
      const newItem: WardrobeItem = {
        id: `demo-item-${Date.now()}`,
        userId: DEMO_USER_ID,
        name: String(body.name ?? "New Garment"),
        category: (body.category as WardrobeCategory) ?? "tops",
        subcategory: body.subcategory ? String(body.subcategory) : null,
        color: String(body.color ?? "neutral"),
        pattern: body.pattern ? String(body.pattern) : "solid",
        style: body.style ? String(body.style) : "minimal",
        fit: body.fit ? String(body.fit) : "relaxed",
        occasions: Array.isArray(body.occasions)
          ? body.occasions.map(String)
          : ["casual"],
        imagePath: "",
        imageUrl: "",
        status: "available",
        isFavorite: false,
        price: typeof body.price === "number" ? body.price : null,
        currency: "INR",
        metadata: {},
        createdAt: new Date().toISOString(),
      };
      demoWardrobe = [newItem, ...demoWardrobe];
      return newItem as T;
    }
  }

  // Single Wardrobe Item
  if (pathname.startsWith("/api/wardrobe/")) {
    const id = pathname.replace("/api/wardrobe/", "");
    const existing = demoWardrobe.find((i) => i.id === id);
    if (!existing) throw new Error("Demo wardrobe item not found.");

    if (method === "GET") return existing as T;
    if (method === "PATCH") {
      const updated: WardrobeItem = {
        ...existing,
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.status !== undefined
          ? { status: body.status as WardrobeItem["status"] }
          : {}),
        ...(body.isFavorite !== undefined
          ? { isFavorite: Boolean(body.isFavorite) }
          : {}),
      };
      demoWardrobe = demoWardrobe.map((i) => (i.id === id ? updated : i));
      return updated as T;
    }
    if (method === "DELETE") {
      demoWardrobe = demoWardrobe.filter((i) => i.id !== id);
      return { deleted: true } as T;
    }
  }

  // Outfits
  if (pathname === "/api/outfits") {
    const savedOnly = params.get("saved") === "true";
    const items = savedOnly ? demoOutfits.filter((o) => o.isSaved) : demoOutfits;
    return { items } as T;
  }

  if (pathname.startsWith("/api/outfits/") && method === "PATCH") {
    const id = pathname.replace("/api/outfits/", "");
    demoOutfits = demoOutfits.map((o) =>
      o.id === id
        ? { ...o, isSaved: body.isSaved !== undefined ? Boolean(body.isSaved) : o.isSaved }
        : o
    );
    const updated = demoOutfits.find((o) => o.id === id);
    return (updated ?? { id }) as T;
  }

  // Stylist Recommend
  if (pathname === "/api/stylist/recommend" && method === "POST") {
    const occasion = String(body.occasion ?? "college");
    const style = String(body.style ?? "minimal");
    const requestedCount = Math.max(
      1,
      Math.min(4, Number(body.count ?? 3) || 3)
    );
    const avail = demoWardrobe.filter((i) => i.status === "available");
    const candidates: Outfit[] = [
      buildOutfit(
        `demo-gen-${Date.now()}-1`,
        `Refined ${occasion.replaceAll("_", " ")} Edit`,
        occasion,
        style,
        `Combines your Ivory Relaxed Linen Shirt and Sand Wide-Leg Tailored Trousers for an effortless ${style.replaceAll("_", " ")} silhouette suited to ${occasion.replaceAll("_", " ")}.`,
        "Tuck the front neatly and finish with your Espresso Leather Tote Bag for tonal contrast.",
        [avail[0] ?? INITIAL_WARDROBE[0]!, avail[1] ?? INITIAL_WARDROBE[1]!, avail[5] ?? INITIAL_WARDROBE[5]!],
        false
      ),
      buildOutfit(
        `demo-gen-${Date.now()}-2`,
        "Layered Olive & Espresso",
        occasion,
        style,
        "Uses your Espresso Ribbed Knit Tank as a sleek base under the Olive Utility Overshirt paired with Indigo Straight-Leg Denim.",
        "Push the overshirt sleeves up to the forearm to keep the silhouette light and structured.",
        [avail[2] ?? INITIAL_WARDROBE[2]!, avail[3] ?? INITIAL_WARDROBE[3]!, avail[4] ?? INITIAL_WARDROBE[4]!],
        false
      ),
      buildOutfit(
        `demo-gen-${Date.now()}-3`,
        "Crisp Denim & Ivory Neutrals",
        occasion,
        style,
        "Balances your Ivory Relaxed Linen Shirt with Indigo Straight-Leg Denim and Clean White Leather Sneakers for easy all-day movement.",
        "Add the Espresso Leather Tote Bag to bring structure to the relaxed denim pairing.",
        [avail[0] ?? INITIAL_WARDROBE[0]!, avail[3] ?? INITIAL_WARDROBE[3]!, avail[5] ?? INITIAL_WARDROBE[5]!, avail[6] ?? INITIAL_WARDROBE[6]!],
        false
      ),
      buildOutfit(
        `demo-gen-${Date.now()}-4`,
        "Tailored Espresso Minimal",
        occasion,
        style,
        "Pairs your fitted Espresso Ribbed Knit Tank with Sand Wide-Leg Tailored Trousers and Clean White Leather Sneakers for clean contrast.",
        "Keep accessories minimal so the espresso and sand palette stays sharp.",
        [avail[2] ?? INITIAL_WARDROBE[2]!, avail[1] ?? INITIAL_WARDROBE[1]!, avail[5] ?? INITIAL_WARDROBE[5]!],
        false
      ),
    ];
    const generated = candidates.slice(0, requestedCount);
    demoOutfits = [...generated, ...demoOutfits.slice(0, 6)];
    return {
      outfits: generated,
      usedFallback: true,
      notice: "Demo Mode: generated outfits from your sample mobile wardrobe.",
    } as T;
  }

  // Feedback
  if (pathname === "/api/feedback" && method === "POST") {
    const outfitId = String(body.outfitId ?? "");
    const feedbackType = body.feedbackType as "like" | "dislike";
    demoOutfits = demoOutfits.map((o) =>
      o.id === outfitId ? { ...o, feedback: feedbackType } : o
    );
    return { recorded: true } as T;
  }

  // Style DNA
  if (pathname === "/api/style-dna") {
    return { profile: demoStyleProfile } as T;
  }

  if (pathname === "/api/style-dna/questionnaire" && method === "POST") {
    const payload = body as unknown as StyleDnaQuestionnairePayload;
    demoStyleProfile = {
      ...demoStyleProfile,
      questionnaireResponses: payload,
      updatedAt: new Date().toISOString(),
    };
    return { profile: demoStyleProfile } as T;
  }

  // Chat
  if (pathname === "/api/chat") {
    if (method === "GET") {
      const sessionId = params.get("sessionId");
      if (sessionId) {
        return (demoChatMessages[sessionId] ?? []) as T;
      }
      return demoChatSessions as T;
    }

    if (method === "POST") {
      const message = String(body.message ?? "").trim();
      const incomingId = body.sessionId ? String(body.sessionId) : null;
      let session = incomingId
        ? demoChatSessions.find((s) => s.id === incomingId)
        : undefined;

      if (!session) {
        session = {
          id: `demo-chat-${Date.now()}`,
          userId: DEMO_USER_ID,
          title: message.slice(0, 28) || "Styling Chat",
          createdAt: new Date().toISOString(),
        };
        demoChatSessions = [session, ...demoChatSessions];
        demoChatMessages[session.id] = [];
      }

      const userMessage: ChatMessage = {
        id: `demo-u-${Date.now()}`,
        sessionId: session.id,
        role: "user",
        content: message,
        createdAt: new Date().toISOString(),
      };

      const assistantMessage: ChatMessage = {
        id: `demo-a-${Date.now() + 1}`,
        sessionId: session.id,
        role: "assistant",
        content:
          "Based on your sample wardrobe and Warm Editorial Minimalist Style DNA, try pairing your Ivory Relaxed Linen Shirt with Sand Wide-Leg Tailored Trousers, or layer the Olive Utility Overshirt over your Espresso Ribbed Knit Tank and Indigo Straight-Leg Denim.",
        referencedItems: [demoWardrobe[0]!, demoWardrobe[1]!, demoWardrobe[4]!],
        suggestionKind: "owned_wardrobe",
        createdAt: new Date().toISOString(),
      };

      demoChatMessages[session.id] = [
        ...(demoChatMessages[session.id] ?? []),
        userMessage,
        assistantMessage,
      ];

      return { session, userMessage, assistantMessage } as T;
    }
  }

  // Calendar
  if (pathname === "/api/calendar") {
    if (method === "GET") return demoCalendar as T;
    if (method === "POST") {
      const entry: OutfitCalendarEntry = {
        id: `demo-cal-${Date.now()}`,
        userId: DEMO_USER_ID,
        outfitId: body.outfitId ? String(body.outfitId) : demoOutfits[0]?.id ?? null,
        outfit: demoOutfits[0] ?? null,
        plannedDate: String(body.plannedDate ?? new Date().toISOString().slice(0, 10)),
        occasion: body.occasion ? String(body.occasion) : "casual",
        status: "planned",
        notes: body.notes ? String(body.notes) : null,
        createdAt: new Date().toISOString(),
      };
      demoCalendar = [entry, ...demoCalendar];
      return entry as T;
    }
  }

  // Smart Buy
  if (pathname === "/api/smart-buy") {
    if (method === "GET") return demoShoppingItems as T;
    if (method === "POST") {
      const name = String(body.name ?? "Evaluated Piece");
      const price = typeof body.price === "number" ? body.price : null;
      const item: ShoppingItem = {
        id: `demo-shop-${Date.now()}`,
        userId: DEMO_USER_ID,
        name,
        imagePath: "",
        imageUrl: "",
        price,
        currency: "INR",
        status: "undecided",
        createdAt: new Date().toISOString(),
        report: {
          productName: name,
          detectedAttributes: {
            category: "tops",
            color: "neutral",
            pattern: "solid",
            style: "minimal",
          },
          possibleDuplicates: [],
          estimatedCombinationsUnlocked: 4,
          combinationExamples: [
            `${name} + Sand Wide-Leg Tailored Trousers + Clean White Leather Sneakers`,
          ],
          budgetAssessment: {
            userBudget: null,
            itemPrice: price,
            currency: "INR",
            withinBudget: null,
            summary: "Evaluated in Demo Mode against your sample capsule wardrobe.",
          },
          reasoning:
            "Complements your warm neutral colour palette without duplicating existing core items.",
          disclaimer: "Demo evaluation using sample wardrobe data.",
          isFallback: true,
        },
      };
      demoShoppingItems = [item, ...demoShoppingItems];
      return item as T;
    }
    if (method === "PATCH") {
      const id = String(body.id ?? "");
      const status = (body.status as ShoppingDecision) ?? "wishlist";
      demoShoppingItems = demoShoppingItems.map((item) =>
        item.id === id ? { ...item, status } : item
      );
      return (demoShoppingItems.find((i) => i.id === id) ?? demoShoppingItems[0]) as T;
    }
  }

  // Outfit Rescue
  if (pathname === "/api/outfit-rescue" && method === "POST") {
    const rescue: OutfitRescueResult = {
      summary:
        "Here are two fast combinations from your sample wardrobe that solve your dilemma without last-minute shopping.",
      wardrobeSuggestions: [
        {
          title: "Instant Polished Minimal",
          itemIds: ["demo-item-1", "demo-item-2", "demo-item-6"],
          items: [demoWardrobe[0]!, demoWardrobe[1]!, demoWardrobe[5]!],
          explanation:
            "Crisp ivory linen paired with wide-leg sand trousers looks put-together in under two minutes.",
          tradeOff: "Light colours require a little extra care in transit.",
        },
      ],
      generalSuggestions: [
        {
          title: "Monochrome Neutral Anchor",
          explanation:
            "When unsure, match two tones from the same warm neutral family and elevate with structured footwear or bag.",
          tradeOff: "Feels understated rather than statement-heavy.",
        },
      ],
      followUpPrompt: "Want a more dressed-up or layered variation?",
      isFallback: true,
    };
    return rescue as T;
  }

  // Outfit Check
  if (pathname === "/api/outfit-check" && method === "POST") {
    const check: OutfitCheckResult = {
      suitabilitySummary:
        "Balanced, occasion-ready proportions with clean neutral harmony.",
      coordinationNotes: [
        "Tonal neutral pairing aligns well with your Warm Editorial Minimalist Style DNA.",
        "Clean footwear keeps the overall silhouette grounded and effortless.",
      ],
      practicalityNotes: [
        "Comfortable fit suitable for extended wear and walking.",
      ],
      suggestedAdjustments: [
        "Add a structured espresso tote or subtle metallic watch to sharpen the finish.",
      ],
      uncertaintyNotes: "Evaluated in Demo Mode without live image inspection.",
      occasion: String(body.occasion ?? "casual"),
      disclaimer: "Demo Mode preview feedback.",
      isFallback: true,
    };
    return check as T;
  }

  return {} as T;
}
