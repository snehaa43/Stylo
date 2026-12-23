export const WARDROBE_CATEGORIES = [
  "tops",
  "bottoms",
  "dresses",
  "outerwear",
  "footwear",
  "accessories",
  "saree",
  "kurta",
  "kurti",
  "lehenga",
  "indo_western",
  "other",
] as const;

export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number];

export const WARDROBE_CATEGORY_LABELS: Record<WardrobeCategory, string> = {
  tops: "Tops & Shirts",
  bottoms: "Bottoms & Jeans",
  dresses: "Dresses",
  outerwear: "Outerwear & Layers",
  footwear: "Footwear",
  accessories: "Accessories",
  saree: "Sarees",
  kurta: "Kurtas",
  kurti: "Kurtis",
  lehenga: "Lehengas",
  indo_western: "Indo-Western",
  other: "Other",
};

export const WARDROBE_STATUSES = [
  "available",
  "in_laundry",
  "archived",
  "unavailable",
] as const;

export type WardrobeStatus = (typeof WARDROBE_STATUSES)[number];

export const OCCASIONS = [
  "college",
  "office",
  "casual",
  "date",
  "party",
  "festive",
  "wedding",
  "travel",
  "traditional_day",
  "formal",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export const OCCASION_LABELS: Record<Occasion, string> = {
  college: "College",
  office: "Office",
  casual: "Casual",
  date: "Date",
  party: "Party",
  festive: "Festive",
  wedding: "Wedding",
  travel: "Travel",
  traditional_day: "Traditional Day",
  formal: "Formal",
};

export const STYLE_TAGS = [
  "minimal",
  "casual",
  "streetwear",
  "old_money",
  "smart_casual",
  "chic",
  "ethnic",
  "indo_western",
  "festive",
  "formal",
  "boho",
  "athleisure",
] as const;

export type StyleTag = (typeof STYLE_TAGS)[number];

export interface ProfileData {
  id: string;
  name: string | null;
  age: number | null;
  city: string | null;
  gender: string | null;
  referral_source: string | null;
  updated_at?: string;
}

export interface StyleDnaQuestionnaireResponses {
  fashionAesthetic: "MINIMALIST" | "OLD_MONEY" | "STREETWEAR" | "BOHEMIAN_VINTAGE";
  colourPreference: "NEUTRAL" | "PASTEL" | "EARTHY" | "VIBRANT";
  clothingFit: "OVERSIZED" | "RELAXED" | "FITTED" | "STRUCTURED";
  lifestyle: "COLLEGE_STUDENT" | "PROFESSIONAL" | "CASUAL_LIFESTYLE" | "SOCIAL_OCCASIONS";
  stylingPriority: "COMFORT" | "ELEGANCE" | "TRENDINESS" | "INDIVIDUALITY";
  experimentationLevel: "CLASSIC" | "OCCASIONAL" | "EXPERIMENTAL" | "BOLD";
  outfitPreference: "TOPS_AND_JEANS" | "SHIRTS_AND_TROUSERS" | "DRESSES_AND_SKIRTS" | "COORDS_AND_LAYERS";
  inspirationSource: "PINTEREST" | "SOCIAL_MEDIA" | "CELEBRITIES_MEDIA" | "PERSONAL_CREATIVITY";
  trendApproach: "TIMELESS" | "BALANCED" | "TREND_FOCUSED" | "UNIQUE";
  primaryGoal: "DISCOVER_STYLE" | "WARDROBE_STYLING" | "DAILY_RECOMMENDATIONS" | "OCCASION_STYLING";
}

export interface StyleDnaQuestionnairePayload {
  questionnaireVersion: "1.0";
  responses: StyleDnaQuestionnaireResponses;
}

export interface StyleDnaAiAnalysis {
  primaryAesthetic: { title: string; description: string };
  secondaryInfluences: string[];
  preferredColourPalette: {
    paletteName: string;
    shades: string[];
    guidance: string;
  };
  preferredSilhouettes: {
    fitFocus: string;
    shapes: string[];
    guidance: string;
  };
  fashionPersonality: { archetype: string; summary: string };
  stylingStrengths: string[];
  outfitRecommendations: {
    title: string;
    occasion: string;
    description: string;
  }[];
  overallSummary: string;
  generatedAt: string;
  source: "gemini" | "fallback";
}

export interface StyleProfile {
  id: string;
  userId: string;
  preferredStyles: string[];
  preferredColors: string[];
  preferredFits: string[];
  dislikedStyles: string[];
  comfortPreferences: string[];
  summary: string | null;
  onboardingCompleted: boolean;
  questionnaireResponses?: StyleDnaQuestionnairePayload | null;
  questionnaireAnalysis?: StyleDnaAiAnalysis | null;
  updatedAt: string;
}

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: WardrobeCategory;
  subcategory: string | null;
  color: string;
  pattern: string | null;
  style: string | null;
  fit: string | null;
  occasions: string[];
  imagePath: string;
  imageUrl: string;
  status: WardrobeStatus;
  isFavorite: boolean;
  price: number | null;
  currency: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ClothingAnalysisResult {
  name: string;
  category: WardrobeCategory;
  subcategory: string;
  color: string;
  pattern: string;
  style: string;
  fit: string;
  occasions: string[];
  confidence: "high" | "medium" | "low";
  confidenceNote: string;
  imagePath?: string;
  imageUrl?: string;
  isFallback?: boolean;
}

export interface OutfitItemDetail {
  id: string;
  outfitId: string;
  wardrobeItemId: string;
  position: number;
  item: WardrobeItem;
}

export interface OutfitContextUsed {
  occasion: string;
  style?: string | null;
  weather?: string | null;
  weatherSource?: string | null;
  comfort?: string | null;
  commute?: string | null;
  extraNotes?: string | null;
}

export interface Outfit {
  id: string;
  userId: string;
  name: string;
  occasion: string;
  style: string | null;
  explanation: string;
  stylingTip: string;
  contextUsed: OutfitContextUsed;
  isSaved: boolean;
  items: OutfitItemDetail[];
  feedback?: "like" | "dislike" | null;
  createdAt: string;
}

export interface WeatherSnapshot {
  available: boolean;
  locationLabel: string | null;
  temperatureC: number | null;
  condition: string | null;
  humidityPct: number | null;
  source: string | null;
  observedAt: string | null;
  reasonUnavailable?: string;
  isManualOverride?: boolean;
}

export interface OutfitRescueResult {
  summary: string;
  wardrobeSuggestions: {
    title: string;
    itemIds: string[];
    items: WardrobeItem[];
    explanation: string;
    tradeOff: string;
  }[];
  generalSuggestions: {
    title: string;
    explanation: string;
    tradeOff: string;
  }[];
  followUpPrompt: string;
  isFallback?: boolean;
}

export interface OutfitCheckResult {
  suitabilitySummary: string;
  coordinationNotes: string[];
  practicalityNotes: string[];
  suggestedAdjustments: string[];
  uncertaintyNotes: string;
  occasion: string;
  disclaimer: string;
  isFallback?: boolean;
}

export type ShoppingDecision = "wishlist" | "bought" | "skipped" | "undecided";

export interface SmartBuyReport {
  productName: string;
  detectedAttributes: {
    category: WardrobeCategory;
    color: string;
    pattern: string;
    style: string;
  };
  possibleDuplicates: {
    itemId: string;
    itemName: string;
    reason: string;
    imageUrl: string;
  }[];
  estimatedCombinationsUnlocked: number;
  combinationExamples: string[];
  budgetAssessment: {
    userBudget: number | null;
    itemPrice: number | null;
    currency: string;
    withinBudget: boolean | null;
    summary: string;
  };
  reasoning: string;
  disclaimer: string;
  isFallback?: boolean;
}

export interface ShoppingItem {
  id: string;
  userId: string;
  name: string;
  imagePath: string;
  imageUrl: string;
  price: number | null;
  currency: string;
  report: SmartBuyReport;
  status: ShoppingDecision;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  referencedItems?: WardrobeItem[];
  suggestionKind?: "owned_wardrobe" | "general_advice" | "mixed";
  createdAt: string;
}

export interface OutfitCalendarEntry {
  id: string;
  userId: string;
  outfitId: string | null;
  outfit?: Outfit | null;
  plannedDate: string;
  occasion: string | null;
  status: "planned" | "worn" | "skipped" | "changed";
  notes: string | null;
  createdAt: string;
}

export interface WardrobeInsightsReport {
  totalItems: number;
  availableItems: number;
  recordedWearEvents: number;
  categoryDistribution: { category: WardrobeCategory; label: string; count: number }[];
  colorDistribution: { color: string; count: number }[];
  mostWorn: { item: WardrobeItem; wearCount: number }[];
  leastWorn: { item: WardrobeItem; wearCount: number }[];
  unusedRecently: WardrobeItem[];
  estimatedCombinations: number;
  wardrobeGaps: { category: string; evidence: string; impact: string }[];
  costPerWear: {
    item: WardrobeItem;
    price: number;
    currency: string;
    wearCount: number;
    costPerWear: number;
  }[];
  dataHonestyNote: string;
}
