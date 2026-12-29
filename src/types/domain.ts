/**
 * Core domain types aligned with Stylo PRD v1.0 (§3, §7, §9, §10).
 * Indian ethnic & Indo-western categories are first-class citizens (§3.1 I).
 */

export const WARDROBE_CATEGORIES = [
  "tops",
  "bottoms",
  "dresses",
  "outerwear",
  "footwear",
  "accessories",
  "kurta",
  "kurti",
  "saree",
  "lehenga",
  "indo_western",
  "ethnic_bottoms",
] as const;

export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number];

export const WARDROBE_CATEGORY_LABELS: Record<WardrobeCategory, string> = {
  tops: "Tops & Shirts",
  bottoms: "Bottoms & Jeans",
  dresses: "Dresses & Jumpsuits",
  outerwear: "Outerwear & Layers",
  footwear: "Footwear",
  accessories: "Accessories",
  kurta: "Kurtas",
  kurti: "Kurtis",
  saree: "Sarees",
  lehenga: "Lehengas",
  indo_western: "Indo-Western",
  ethnic_bottoms: "Ethnic Bottoms (Palazzos, Churidars, Dhotis)",
};

export const WARDROBE_STATUSES = [
  "available",
  "in_laundry",
  "archived",
  "unavailable",
] as const;

export type WardrobeStatus = (typeof WARDROBE_STATUSES)[number];

export const WARDROBE_STATUS_LABELS: Record<WardrobeStatus, string> = {
  available: "Available",
  in_laundry: "In Laundry",
  archived: "Archived",
  unavailable: "Unavailable",
};

export const OCCASIONS = [
  "college",
  "office",
  "internship",
  "casual",
  "party",
  "date",
  "wedding",
  "festive",
  "traditional_day",
  "travel",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export const OCCASION_LABELS: Record<Occasion, string> = {
  college: "College",
  office: "Office",
  internship: "Internship",
  casual: "Casual Everyday",
  party: "Party",
  date: "Date",
  wedding: "Wedding",
  festive: "Festive",
  traditional_day: "College Traditional Day",
  travel: "Travel",
};

export const STYLE_TAGS = [
  "minimal",
  "smart_casual",
  "streetwear",
  "classic",
  "ethnic_traditional",
  "indo_western",
  "boho",
  "athleisure",
  "monochrome",
  "pastel_soft",
] as const;

export type StyleTag = (typeof STYLE_TAGS)[number];

export const STYLE_TAG_LABELS: Record<StyleTag, string> = {
  minimal: "Minimal",
  smart_casual: "Smart Casual",
  streetwear: "Streetwear",
  classic: "Classic Tailored",
  ethnic_traditional: "Ethnic & Traditional",
  indo_western: "Indo-Western",
  boho: "Relaxed Boho",
  athleisure: "Athleisure",
  monochrome: "Monochrome",
  pastel_soft: "Soft Pastel",
};

export const COLOR_PALETTE_OPTIONS = [
  "ivory",
  "beige",
  "black",
  "white",
  "navy",
  "olive",
  "pastel_blush",
  "sage",
  "terracotta",
  "mustard",
  "maroon",
  "indigo",
  "lavender",
  "grey",
] as const;

export const FIT_OPTIONS = [
  "relaxed",
  "regular",
  "tailored",
  "oversized",
  "flowy",
  "structured",
] as const;

export const COMFORT_OPTIONS = [
  "breathable_fabrics",
  "easy_commute",
  "modest_coverage",
  "lightweight_layers",
  "all_day_footwear",
  "low_maintenance",
] as const;

export const QUESTIONNAIRE_AESTHETIC_IDS = [
  "MINIMALIST",
  "OLD_MONEY",
  "STREETWEAR",
  "BOHEMIAN_VINTAGE",
] as const;
export const QUESTIONNAIRE_COLOUR_IDS = [
  "NEUTRAL",
  "PASTEL",
  "EARTHY",
  "VIBRANT",
] as const;
export const QUESTIONNAIRE_FIT_IDS = [
  "OVERSIZED",
  "RELAXED",
  "FITTED",
  "STRUCTURED",
] as const;
export const QUESTIONNAIRE_LIFESTYLE_IDS = [
  "COLLEGE_STUDENT",
  "PROFESSIONAL",
  "CASUAL_LIFESTYLE",
  "SOCIAL_OCCASIONS",
] as const;
export const QUESTIONNAIRE_PRIORITY_IDS = [
  "COMFORT",
  "ELEGANCE",
  "TRENDINESS",
  "INDIVIDUALITY",
] as const;
export const QUESTIONNAIRE_EXPERIMENTATION_IDS = [
  "CLASSIC",
  "OCCASIONAL",
  "EXPERIMENTAL",
  "BOLD",
] as const;
export const QUESTIONNAIRE_OUTFIT_IDS = [
  "TOPS_AND_JEANS",
  "SHIRTS_AND_TROUSERS",
  "DRESSES_AND_SKIRTS",
  "COORDS_AND_LAYERS",
] as const;
export const QUESTIONNAIRE_INSPIRATION_IDS = [
  "PINTEREST",
  "SOCIAL_MEDIA",
  "CELEBRITIES_MEDIA",
  "PERSONAL_CREATIVITY",
] as const;
export const QUESTIONNAIRE_TREND_IDS = [
  "TIMELESS",
  "BALANCED",
  "TREND_FOCUSED",
  "UNIQUE",
] as const;
export const QUESTIONNAIRE_GOAL_IDS = [
  "DISCOVER_STYLE",
  "WARDROBE_STYLING",
  "DAILY_RECOMMENDATIONS",
  "OCCASION_STYLING",
] as const;

export interface StyleDnaQuestionnaireResponses {
  fashionAesthetic: (typeof QUESTIONNAIRE_AESTHETIC_IDS)[number];
  colourPreference: (typeof QUESTIONNAIRE_COLOUR_IDS)[number];
  clothingFit: (typeof QUESTIONNAIRE_FIT_IDS)[number];
  lifestyle: (typeof QUESTIONNAIRE_LIFESTYLE_IDS)[number];
  stylingPriority: (typeof QUESTIONNAIRE_PRIORITY_IDS)[number];
  experimentationLevel: (typeof QUESTIONNAIRE_EXPERIMENTATION_IDS)[number];
  outfitPreference: (typeof QUESTIONNAIRE_OUTFIT_IDS)[number];
  inspirationSource: (typeof QUESTIONNAIRE_INSPIRATION_IDS)[number];
  trendApproach: (typeof QUESTIONNAIRE_TREND_IDS)[number];
  primaryGoal: (typeof QUESTIONNAIRE_GOAL_IDS)[number];
}

export interface StyleDnaQuestionnairePayload {
  questionnaireVersion: "1.0";
  responses: StyleDnaQuestionnaireResponses;
}

export interface StyleDnaAiAnalysis {
  primaryAesthetic: {
    title: string;
    description: string;
  };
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
  fashionPersonality: {
    archetype: string;
    summary: string;
  };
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

export interface StylePreferenceSignal {
  id: string;
  userId: string;
  preferenceType: "style" | "color" | "fit" | "inspiration" | "outfit_feedback" | "constraint";
  preferenceValue: string;
  sentiment: "like" | "dislike" | "neutral";
  source: "onboarding" | "discover" | "stylist" | "manual";
  createdAt: string;
}

export interface InspirationCard {
  id: string;
  title: string;
  style: StyleTag;
  occasion: Occasion;
  colors: string[];
  fit: string;
  description: string;
  imageUrl: string;
  culturalContext: "indian" | "indo_western" | "global";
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
  subcategory: string | null;
  color: string;
  pattern: string;
  style: string;
  fit: string;
  occasions: Occasion[];
  confidence: "high" | "medium" | "low";
  notes: string;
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

export interface Outfit {
  id: string;
  userId: string;
  name: string;
  occasion: string;
  style: string;
  explanation: string;
  stylingTip: string | null;
  contextUsed: {
    occasion: string;
    style?: string;
    weather?: string | null;
    weatherSource?: string | null;
    comfort?: string | null;
    commute?: string | null;
    extraNotes?: string | null;
  };
  isSaved: boolean;
  items: OutfitItemDetail[];
  feedback?: "like" | "dislike" | null;
  createdAt: string;
}

export interface GeminiOutfitCandidate {
  name: string;
  itemIds: string[];
  occasion: string;
  style: string;
  explanation: string;
  stylingTip: string;
}

export interface GeminiOutfitResponse {
  outfits: GeminiOutfitCandidate[];
}

export interface OutfitFeedbackRecord {
  id: string;
  userId: string;
  outfitId: string;
  feedbackType: "like" | "dislike" | "save" | "reject";
  comment: string | null;
  createdAt: string;
}

export interface OutfitHistoryEntry {
  id: string;
  userId: string;
  outfitId: string;
  outfitName: string;
  occasion: string;
  items: WardrobeItem[];
  wornAt: string;
  notes: string | null;
}

export type CalendarPlanStatus = "planned" | "worn" | "skipped" | "changed";

export interface OutfitCalendarEntry {
  id: string;
  userId: string;
  outfitId: string;
  outfitName: string;
  items: WardrobeItem[];
  scheduledDate: string; // YYYY-MM-DD
  eventName: string;
  status: CalendarPlanStatus;
}

export interface WeatherSnapshot {
  available: boolean;
  location: string | null;
  temperatureC: number | null;
  condition: string | null;
  humidityPercent: number | null;
  advisory: string | null;
  source: string | null;
  observedAt: string | null;
  reasonUnavailable?: string;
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
  wardrobeGaps: {
    category: string;
    evidence: string;
    impact: string;
  }[];
  costPerWear: {
    item: WardrobeItem;
    price: number;
    currency: string;
    wearCount: number;
    costPerWear: number;
  }[];
  measuredVsEstimatedNote: string;
}

export interface StyleEvolutionReport {
  periodLabel: string;
  dataRangeStart: string | null;
  dataRangeEnd: string | null;
  hasSufficientData: boolean;
  insufficientDataReason: string | null;
  dataSourcesUsed: string[];
  topStyles: { style: string; count: number }[];
  topColors: { color: string; count: number }[];
  mostUsedOutfits: { outfitId: string; outfitName: string; wearCount: number }[];
  recentPreferenceChanges: {
    preference: string;
    sentiment: "like" | "dislike" | "neutral";
    source: string;
    recordedAt: string;
  }[];
  monthlySummary: string | null;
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

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface MissingProductSuggestion {
  category: string;
  product_name: string;
  color: string;
  style: string;
  keywords: string[];
  reason: string;
}

export interface AffiliateProduct {
  id: string;
  name: string;
  category: string;
  color: string;
  style: string;
  keywords: string[];
  imageUrl: string | null;
  affiliateUrl: string;
  isActive: boolean;
  createdAt: string;
}

export interface MatchedAffiliateProduct {
  id: string;
  name: string;
  category: string;
  color: string;
  style: string;
  imageUrl: string | null;
  affiliateUrl: string;
  matchedCategory: string;
  matchedProductName: string;
  reason: string;
  score: number;
}

export interface AffiliateRecommendationGroup {
  suggestion: MissingProductSuggestion;
  products: MatchedAffiliateProduct[];
}

export interface AffiliateRecommendResult {
  groups: AffiliateRecommendationGroup[];
  products: MatchedAffiliateProduct[];
  missingProducts: MissingProductSuggestion[];
  disclosure: string;
  usedFallback?: boolean;
}
