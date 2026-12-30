import type {
  AffiliateProduct,
  AffiliateRecommendationGroup,
  MatchedAffiliateProduct,
  MissingProductSuggestion,
  Outfit,
  StyleProfile,
  WardrobeItem,
} from "@/types/domain";

export const AMAZON_AFFILIATE_DISCLOSURE =
  "As an Amazon Associate, Stylo earns from qualifying purchases.";

const MAX_MISSING_SUGGESTIONS = 5;
const MAX_PRODUCTS_PER_CATEGORY = 3;
const DEFAULT_MAX_PER_CATEGORY = 1;
const DEFAULT_MAX_TOTAL_PRODUCTS = 3;
const MIN_MATCH_SCORE = 50;

/**
 * Allowed Amazon Associates hostnames (full links and official Amazon shorteners).
 */
const ALLOWED_AMAZON_HOSTS = [
  "amazon.com",
  "amazon.in",
  "amazon.co.uk",
  "amazon.ca",
  "amazon.de",
  "amazon.fr",
  "amazon.it",
  "amazon.es",
  "amazon.com.au",
  "amazon.co.jp",
  "amazon.ae",
  "amazon.sg",
  "amzn.to",
  "amzn.in",
  "amzn.eu",
  "a.co",
  "link.amazon",
];

/**
 * Strictly validates that an affiliate URL is a safe HTTPS Amazon link.
 * Rejects javascript:, http:, malformed URLs, or non-Amazon hosts.
 */
export function isValidAffiliateUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_AMAZON_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

/**
 * Validates optional product image URLs (HTTPS or local /images/ path).
 * Returns null if missing or invalid so the UI renders a clean fallback.
 */
export function sanitizeProductImageUrl(
  raw: string | null | undefined
): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/images/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function normalizeText(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[_/&-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singularizeToken(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.endsWith("es") && !token.endsWith("shoes") && !token.endsWith("laces")) {
    return token.slice(0, -2);
  }
  if (token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("dress")) {
    return token.slice(0, -1);
  }
  return token;
}

function tokenize(value: string | null | undefined): string[] {
  const norm = normalizeText(value);
  if (!norm) return [];
  const STOPWORDS = new Set([
    "a",
    "an",
    "the",
    "for",
    "with",
    "and",
    "or",
    "of",
    "to",
    "in",
    "on",
    "your",
    "this",
    "that",
    "look",
    "outfit",
    "pair",
    "piece",
    "style",
  ]);
  return norm
    .split(" ")
    .map(singularizeToken)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/**
 * Broad category groups so e.g. "block heels" matches "footwear" or "heels",
 * while never matching unrelated categories like "watch" or "handbag".
 */
const CATEGORY_GROUPS: Record<string, string[]> = {
  footwear: [
    "footwear",
    "shoe",
    "shoes",
    "heel",
    "heels",
    "block heel",
    "stiletto",
    "sneaker",
    "sneakers",
    "loafer",
    "loafers",
    "sandal",
    "sandals",
    "flat",
    "flats",
    "boot",
    "boots",
    "jutti",
    "juttis",
    "mojari",
    "kolhapuri",
    "mule",
    "mules",
    "wedge",
    "wedges",
  ],
  bags: [
    "bag",
    "bags",
    "handbag",
    "handbags",
    "tote",
    "clutch",
    "potli",
    "crossbody",
    "sling",
    "shoulder bag",
    "satchel",
    "backpack",
    "purse",
    "mini bag",
  ],
  jewelry: [
    "jewelry",
    "jewellery",
    "earring",
    "earrings",
    "stud",
    "studs",
    "hoop",
    "hoops",
    "jhumka",
    "jhumkas",
    "necklace",
    "pendant",
    "chain",
    "choker",
    "bracelet",
    "bangle",
    "bangles",
    "ring",
    "rings",
    "anklet",
  ],
  watches: ["watch", "watches", "wristwatch", "timepiece"],
  belts: ["belt", "belts", "waist belt"],
  eyewear: ["sunglasses", "eyewear", "shades", "glasses"],
  outerwear: [
    "outerwear",
    "blazer",
    "jacket",
    "cardigan",
    "coat",
    "shrug",
    "trench",
    "stole",
    "dupatta",
    "shawl",
    "scarf",
    "layer",
  ],
  accessories: ["accessory", "accessories", "hair clip", "headband", "brooch"],
  tops: ["top", "tops", "shirt", "blouse", "tee", "tshirt", "camisole", "kurta", "kurti"],
  bottoms: ["bottom", "bottoms", "trouser", "trousers", "pant", "pants", "jean", "jeans", "skirt", "palazzo"],
};

function resolveCategoryGroup(rawCategory: string, nameOrKeywords = ""): string | null {
  const haystack = `${normalizeText(rawCategory)} ${normalizeText(nameOrKeywords)}`.trim();
  if (!haystack) return null;

  // Check specific groups before broad "accessories"
  const priorityOrder = [
    "footwear",
    "bags",
    "jewelry",
    "watches",
    "belts",
    "eyewear",
    "outerwear",
    "tops",
    "bottoms",
    "accessories",
  ];

  for (const group of priorityOrder) {
    const terms = CATEGORY_GROUPS[group]!;
    if (
      terms.some((term) => {
        const re = new RegExp(`\\b${term.replace(/\s+/g, "\\s+")}\\b`, "i");
        return re.test(haystack);
      })
    ) {
      return group;
    }
  }
  return normalizeText(rawCategory) || null;
}

const COLOR_FAMILIES: Record<string, string[]> = {
  black: ["black", "charcoal", "onyx", "jet", "ebony"],
  white: ["white", "ivory", "off white", "cream", "pearl", "ecru"],
  beige: ["beige", "tan", "camel", "taupe", "nude", "sand", "khaki", "oat", "champagne"],
  brown: ["brown", "chocolate", "espresso", "cognac", "chestnut", "mocha", "rust"],
  metallic_silver: ["silver", "platinum", "chrome", "rhodium", "pewter", "grey", "gray"],
  metallic_gold: ["gold", "golden", "rose gold", "brass", "bronze", "antique gold", "champagne"],
  navy: ["navy", "midnight", "indigo", "cobalt", "denim", "blue"],
  olive: ["olive", "sage", "emerald", "forest", "mint", "green"],
  blush: ["blush", "pink", "rose", "mauve", "lavender", "pastel"],
  red: ["red", "maroon", "burgundy", "wine", "crimson", "coral", "terracotta"],
  yellow: ["yellow", "mustard", "ochre", "amber"],
};

const HARMONIOUS_COLOR_GROUPS: Record<string, string[]> = {
  black: ["metallic_silver", "metallic_gold", "white", "beige"],
  white: ["beige", "metallic_silver", "metallic_gold", "black"],
  beige: ["brown", "white", "metallic_gold", "black"],
  brown: ["beige", "metallic_gold", "white"],
  metallic_silver: ["black", "white", "navy"],
  metallic_gold: ["beige", "brown", "white", "red", "olive"],
  navy: ["white", "beige", "metallic_silver", "brown"],
  olive: ["beige", "brown", "white", "metallic_gold"],
  blush: ["white", "beige", "metallic_gold", "metallic_silver"],
  red: ["metallic_gold", "black", "beige", "white"],
  yellow: ["beige", "brown", "metallic_gold", "white"],
};

function getColorFamily(raw: string): string | null {
  const norm = normalizeText(raw);
  if (!norm) return null;
  for (const [family, shades] of Object.entries(COLOR_FAMILIES)) {
    if (shades.some((s) => norm.includes(s))) {
      return family;
    }
  }
  return norm;
}

const STYLE_SYNONYMS: Record<string, string[]> = {
  minimal: ["minimal", "minimalist", "clean", "understated", "modern", "sleek", "simple"],
  old_money: ["old money", "classic", "tailored", "timeless", "refined", "sophisticated", "elegant", "polished"],
  smart_casual: ["smart casual", "chic", "everyday", "casual", "relaxed", "effortless", "versatile"],
  streetwear: ["streetwear", "urban", "oversized", "edgy", "sporty", "athleisure", "chunky"],
  ethnic: ["ethnic", "traditional", "festive", "indian", "indo western", "embroidered", "artisan", "kundan"],
  boho: ["boho", "bohemian", "vintage", "artistic", "retro", "textured"],
};

function getStyleGroups(raw: string): Set<string> {
  const norm = normalizeText(raw);
  const matched = new Set<string>();
  if (!norm) return matched;
  for (const [group, terms] of Object.entries(STYLE_SYNONYMS)) {
    if (terms.some((t) => norm.includes(t))) {
      matched.add(group);
    }
  }
  if (matched.size === 0) matched.add(norm);
  return matched;
}

const OCCASION_KEYWORDS: Record<string, string[]> = {
  college: ["college", "campus", "everyday", "casual", "comfortable", "minimal", "tote", "sneaker", "flat"],
  office: ["office", "work", "formal", "structured", "polished", "tailored", "loafer", "blazer", "tote", "watch"],
  internship: ["internship", "office", "work", "smart", "polished", "classic", "structured", "loafer"],
  casual: ["casual", "everyday", "relaxed", "minimal", "comfortable", "crossbody", "sneaker", "sandal"],
  party: ["party", "evening", "statement", "heel", "clutch", "satin", "metallic", "elegant", "chic"],
  date: ["date", "evening", "romantic", "chic", "elegant", "heel", "mini bag", "delicate", "earring"],
  wedding: ["wedding", "festive", "ethnic", "traditional", "gold", "potli", "jhumka", "jutti", "embroidered"],
  festive: ["festive", "ethnic", "traditional", "gold", "potli", "jhumka", "jutti", "statement"],
  traditional_day: ["traditional", "ethnic", "festive", "jutti", "jhumka", "dupatta", "bangle", "potli"],
  travel: ["travel", "comfortable", "lightweight", "crossbody", "sneaker", "backpack", "sunglasses"],
};

/**
 * Filters out missing-product suggestions that the user already owns in their
 * active wardrobe or that are already represented in the generated outfits.
 */
export function filterOutOwnedSuggestions(
  suggestions: MissingProductSuggestion[],
  wardrobeItems: WardrobeItem[],
  outfitItems: WardrobeItem[]
): MissingProductSuggestion[] {
  const ownedActive = wardrobeItems.filter(
    (item) => item.status !== "archived"
  );
  const allOwned = [...outfitItems, ...ownedActive];
  const seenKeys = new Set<string>();

  const filtered: MissingProductSuggestion[] = [];

  for (const suggestion of suggestions) {
    if (filtered.length >= MAX_MISSING_SUGGESTIONS) break;

    const dedupKey = `${normalizeText(suggestion.category)}::${normalizeText(suggestion.product_name)}`;
    if (seenKeys.has(dedupKey)) continue;

    const sugGroup = resolveCategoryGroup(
      suggestion.category,
      suggestion.product_name
    );
    const sugColorFamily = getColorFamily(suggestion.color);
    const sugTokens = new Set([
      ...tokenize(suggestion.product_name),
      ...tokenize(suggestion.category),
    ]);

    const alreadyOwned = allOwned.some((item) => {
      const itemGroup = resolveCategoryGroup(
        item.subcategory ?? item.category,
        item.name
      );
      const itemColorFamily = getColorFamily(item.color);
      const itemTokens = new Set([
        ...tokenize(item.name),
        ...tokenize(item.subcategory),
      ]);

      // Check direct token overlap (e.g. "black block heels" vs owned "Black Block Heels")
      let sharedSpecificTokens = 0;
      for (const token of sugTokens) {
        if (itemTokens.has(token)) sharedSpecificTokens += 1;
      }
      if (sharedSpecificTokens >= 2) {
        return true;
      }

      // Same narrow category group AND same color family
      if (
        sugGroup &&
        itemGroup &&
        sugGroup === itemGroup &&
        sugColorFamily &&
        itemColorFamily &&
        sugColorFamily === itemColorFamily
      ) {
        return true;
      }

      // If the generated outfit ALREADY includes this exact footwear/bag/outerwear group
      // and the suggestion is for that same broad slot with overlapping subtype
      const isInOutfit = outfitItems.some((oi) => oi.id === item.id);
      if (isInOutfit && sugGroup && itemGroup === sugGroup) {
        if (sugGroup === "footwear" || sugGroup === "outerwear") {
          return true;
        }
      }

      return false;
    });

    if (!alreadyOwned) {
      seenKeys.add(dedupKey);
      filtered.push(suggestion);
    }
  }

  return filtered;
}

function normalizeGender(
  raw: string | null | undefined
): "female" | "male" | null {
  const norm = normalizeText(raw);
  if (!norm) return null;
  if (["female", "woman", "women", "girl", "feminine", "she", "her"].some((t) => norm === t || norm.startsWith(`${t} `))) {
    return "female";
  }
  if (["male", "man", "men", "boy", "masculine", "he", "him"].some((t) => norm === t || norm.startsWith(`${t} `))) {
    return "male";
  }
  return null;
}

function inferGenderFromOutfitItems(
  items: WardrobeItem[] | undefined
): "female" | "male" | null {
  if (!items || items.length === 0) return null;
  const womensCategories = new Set(["saree", "lehenga", "kurti", "dresses"]);
  if (items.some((i) => womensCategories.has(i.category))) {
    return "female";
  }
  return null;
}

function detectProductTargetGender(
  product: AffiliateProduct
): "female" | "male" | "unisex" {
  const text = normalizeText(
    `${product.name} ${product.category} ${product.keywords.join(" ")}`
  );
  const hasFemale =
    /\b(women|womens|woman|ladies|girl|girls|heel|heels|stiletto|jhumka|jhumkas|potli|clutch|handbag|saree|lehenga|kurti)\b/.test(
      text
    );
  const hasMale = /\b(men|mens|man|gentlemen|boy|boys)\b/.test(text);

  if (hasFemale && !hasMale) return "female";
  if (hasMale && !hasFemale) return "male";
  return "unisex";
}

type FootwearSubtype = "heels" | "sneakers" | "formal" | "ethnic" | "sandals";

function detectFootwearSubtype(text: string): FootwearSubtype | null {
  const norm = normalizeText(text);
  if (/\b(heel|heels|block heel|stiletto|pump|pumps|wedge|wedges)\b/.test(norm)) {
    return "heels";
  }
  if (/\b(sneaker|sneakers|trainer|trainers|runner|running)\b/.test(norm)) {
    return "sneakers";
  }
  if (/\b(jutti|juttis|mojari|kolhapuri)\b/.test(norm)) {
    return "ethnic";
  }
  if (/\b(loafer|loafers|oxford|oxfords|derby|brogue|formal shoe|dress shoe|mens shoe|men shoe)\b/.test(norm)) {
    return "formal";
  }
  if (/\b(sandal|sandals|flat|flats|mule|mules|slide|slides)\b/.test(norm)) {
    return "sandals";
  }
  return null;
}

/**
 * Prevents clearly incompatible footwear subtypes from matching
 * (e.g. sneakers for a heels suggestion, or party heels for a sneakers suggestion).
 */
function hasFootwearSubtypeConflict(
  suggestion: MissingProductSuggestion,
  product: AffiliateProduct
): boolean {
  const sugSub = detectFootwearSubtype(
    `${suggestion.product_name} ${suggestion.category} ${suggestion.keywords.join(" ")}`
  );
  const prodSub = detectFootwearSubtype(
    `${product.name} ${product.category} ${product.keywords.join(" ")}`
  );
  if (!sugSub || !prodSub || sugSub === prodSub) return false;

  // Allow ethnic/heels overlap slightly for festive looks, but block all other mismatches
  if (
    (sugSub === "ethnic" && prodSub === "heels") ||
    (sugSub === "heels" && prodSub === "sandals")
  ) {
    return false;
  }
  return true;
}

/**
 * Computes a weighted relevance score (0–100) between a missing-product
 * suggestion and an active affiliate catalogue record.
 *
 * Weights:
 * - Category match:    30 pts (hard gate: 0 => rejected)
 * - Colour match:      18 pts
 * - Fashion style:     20 pts
 * - Keywords & name:   18 pts
 * - Occasion relevance:14 pts
 */
export function scoreAffiliateProduct(
  suggestion: MissingProductSuggestion,
  product: AffiliateProduct,
  context: {
    occasion?: string | null;
    style?: string | null;
    userGender?: string | null;
  }
): number {
  // 0. Gender compatibility gate
  const resolvedGender = normalizeGender(context.userGender);
  const productGender = detectProductTargetGender(product);
  if (
    resolvedGender &&
    productGender !== "unisex" &&
    productGender !== resolvedGender
  ) {
    return 0;
  }

  const sugCategoryNorm = normalizeText(suggestion.category);
  const prodCategoryNorm = normalizeText(product.category);
  const prodText = `${product.name} ${product.keywords.join(" ")}`;

  const sugGroup = resolveCategoryGroup(
    suggestion.category,
    suggestion.product_name
  );
  const prodGroup = resolveCategoryGroup(product.category, prodText);

  // 1. Product category (30 points) — required relevance gate
  let categoryScore = 0;
  if (sugCategoryNorm && prodCategoryNorm && sugCategoryNorm === prodCategoryNorm) {
    categoryScore = 30;
  } else if (sugGroup && prodGroup && sugGroup === prodGroup) {
    categoryScore = 26;
  } else {
    const sugCatTokens = tokenize(suggestion.category);
    const prodCatTokens = new Set([
      ...tokenize(product.category),
      ...tokenize(product.name),
      ...product.keywords.flatMap((k) => tokenize(k)),
    ]);
    if (sugCatTokens.some((t) => prodCatTokens.has(t))) {
      categoryScore = 18;
    }
  }

  if (categoryScore === 0) {
    return 0;
  }

  // Reject conflicting footwear subtypes (e.g. sneakers vs heels vs dress shoes)
  if (sugGroup === "footwear" && hasFootwearSubtypeConflict(suggestion, product)) {
    return 0;
  }

  // 2. Colour compatibility (18 points)
  let colorScore = 0;
  const sugColorNorm = normalizeText(suggestion.color);
  const prodColorNorm = normalizeText(product.color);
  const sugColorFamily = getColorFamily(suggestion.color);
  const prodColorFamily = getColorFamily(
    product.color || product.name
  );

  if (sugColorNorm && prodColorNorm && sugColorNorm === prodColorNorm) {
    colorScore = 18;
  } else if (sugColorFamily && prodColorFamily && sugColorFamily === prodColorFamily) {
    colorScore = 16;
  } else if (
    sugColorFamily &&
    prodColorFamily &&
    HARMONIOUS_COLOR_GROUPS[sugColorFamily]?.includes(prodColorFamily)
  ) {
    colorScore = 10;
  } else if (!sugColorNorm || !prodColorNorm) {
    colorScore = 5;
  }

  // 3. Fashion style match (20 points)
  let styleScore = 0;
  const targetStyleText = `${suggestion.style} ${context.style ?? ""}`.trim();
  const prodStyleText = `${product.style} ${product.keywords.join(" ")}`.trim();
  const sugStyleGroups = getStyleGroups(targetStyleText);
  const prodStyleGroups = getStyleGroups(prodStyleText);

  let styleOverlap = 0;
  for (const g of sugStyleGroups) {
    if (prodStyleGroups.has(g)) styleOverlap += 1;
  }
  if (
    normalizeText(suggestion.style) &&
    normalizeText(product.style) &&
    normalizeText(suggestion.style) === normalizeText(product.style)
  ) {
    styleScore = 20;
  } else if (styleOverlap > 0) {
    styleScore = 16;
  } else if (prodStyleGroups.has("minimal") || prodStyleGroups.has("smart_casual")) {
    styleScore = 5;
  }

  // 4. Keywords & product name overlap (18 points)
  const sugKeywords = new Set([
    ...suggestion.keywords.flatMap((k) => tokenize(k)),
    ...tokenize(suggestion.product_name),
  ]);
  const prodKeywords = new Set([
    ...product.keywords.flatMap((k) => tokenize(k)),
    ...tokenize(product.name),
    ...tokenize(product.category),
  ]);

  let kwHits = 0;
  for (const kw of sugKeywords) {
    if (prodKeywords.has(kw)) kwHits += 1;
  }
  const keywordScore =
    sugKeywords.size > 0
      ? Math.min(18, Math.round((kwHits / Math.min(sugKeywords.size, 4)) * 18))
      : 0;

  // 5. Occasion relevance (14 points)
  let occasionScore = 0;
  const occKey = normalizeText(context.occasion).replace(/\s+/g, "_");
  const occTerms = OCCASION_KEYWORDS[occKey] ?? tokenize(context.occasion);
  if (occTerms.length > 0) {
    const prodFullNorm = normalizeText(
      `${product.name} ${product.style} ${product.category} ${product.keywords.join(" ")}`
    );
    const directOccHit =
      occKey && prodFullNorm.includes(occKey.replaceAll("_", " "));
    const occHits = occTerms.filter((t) => prodFullNorm.includes(t)).length;
    occasionScore = Math.min(14, (directOccHit ? 8 : 0) + occHits * 3);
  }

  return Math.min(
    100,
    categoryScore + colorScore + styleScore + keywordScore + occasionScore
  );
}

/**
 * Matches Gemini's missing-product suggestions against active Supabase
 * affiliate_products rows, applying strict validation, gender/subtype filtering,
 * deduplication, per-category limits (1 best match per slot by default, max 3),
 * and an overall curated cap (default 4) so we never dump the entire catalogue.
 */
export function matchAffiliateProducts(options: {
  suggestions: MissingProductSuggestion[];
  catalogue: AffiliateProduct[];
  context: {
    occasion?: string | null;
    style?: string | null;
    userGender?: string | null;
    outfitItems?: WardrobeItem[];
  };
  maxPerCategory?: number;
  maxTotalProducts?: number;
  minScore?: number;
}): {
  groups: AffiliateRecommendationGroup[];
  products: MatchedAffiliateProduct[];
} {
  const maxPerCategory = Math.min(
    MAX_PRODUCTS_PER_CATEGORY,
    Math.max(1, options.maxPerCategory ?? DEFAULT_MAX_PER_CATEGORY)
  );
  const maxTotalProducts = Math.max(
    1,
    options.maxTotalProducts ?? DEFAULT_MAX_TOTAL_PRODUCTS
  );
  const minScore = options.minScore ?? MIN_MATCH_SCORE;
  const effectiveGender =
    normalizeGender(options.context.userGender) ??
    inferGenderFromOutfitItems(options.context.outfitItems);

  // Only active products with valid HTTPS Amazon affiliate URLs are eligible.
  const eligibleCatalogue = options.catalogue.filter(
    (product) =>
      product.isActive === true && isValidAffiliateUrl(product.affiliateUrl)
  );

  if (eligibleCatalogue.length === 0 || options.suggestions.length === 0) {
    return { groups: [], products: [] };
  }

  const cappedSuggestions = options.suggestions.slice(0, MAX_MISSING_SUGGESTIONS);

  // Score every (suggestion, product) pair and rank groups by their top match
  // so the strongest occasion-fit categories are always selected first.
  const scoredBySuggestion = cappedSuggestions
    .map((suggestion, idx) => {
      const matches = eligibleCatalogue
        .map((product) => ({
          product,
          score: scoreAffiliateProduct(suggestion, product, {
            occasion: options.context.occasion,
            style: options.context.style,
            userGender: effectiveGender,
          }),
        }))
        .filter((entry) => entry.score >= minScore)
        .sort((a, b) => b.score - a.score);
      return {
        idx,
        suggestion,
        matches,
        topScore: matches[0]?.score ?? 0,
      };
    })
    .filter((entry) => entry.matches.length > 0)
    .sort((a, b) => b.topScore - a.topScore || a.idx - b.idx);

  const usedProductIds = new Set<string>();
  const groups: AffiliateRecommendationGroup[] = [];
  const flatProducts: MatchedAffiliateProduct[] = [];

  for (const { suggestion, matches } of scoredBySuggestion) {
    if (flatProducts.length >= maxTotalProducts) break;
    const picked: MatchedAffiliateProduct[] = [];

    for (const { product, score } of matches) {
      if (picked.length >= maxPerCategory) break;
      if (flatProducts.length >= maxTotalProducts) break;
      if (usedProductIds.has(product.id)) continue;

      usedProductIds.add(product.id);
      const matched: MatchedAffiliateProduct = {
        id: product.id,
        name: product.name,
        category: product.category,
        color: product.color,
        style: product.style,
        imageUrl: sanitizeProductImageUrl(product.imageUrl),
        affiliateUrl: product.affiliateUrl.trim(),
        matchedCategory: suggestion.category,
        matchedProductName: suggestion.product_name,
        reason: suggestion.reason,
        score,
      };
      picked.push(matched);
      flatProducts.push(matched);
    }

    if (picked.length > 0) {
      groups.push({ suggestion, products: picked });
    }
  }

  return { groups, products: flatProducts };
}

/**
 * Deterministic fallback when Gemini is unavailable or fails schema validation.
 * Selects 2–3 occasion-specific missing categories tailored to the outfit,
 * occasion, and gender so different occasions produce visibly distinct pieces.
 */
export function buildDeterministicMissingProducts(options: {
  outfits: Pick<Outfit, "occasion" | "style" | "items">[];
  wardrobeItems: WardrobeItem[];
  styleProfile: StyleProfile | null;
  userGender?: string | null;
}): MissingProductSuggestion[] {
  const outfitItems = options.outfits.flatMap((o) => o.items.map((i) => i.item));
  const primaryOutfit = options.outfits[0];
  const occasion = primaryOutfit?.occasion ?? "casual";
  const style =
    primaryOutfit?.style ??
    options.styleProfile?.preferredStyles[0] ??
    "minimal";
  const outfitColors = Array.from(
    new Set(outfitItems.map((i) => normalizeText(i.color)).filter(Boolean))
  );
  const anchorColor = outfitColors[0] || "black";
  const gender =
    normalizeGender(options.userGender) ??
    inferGenderFromOutfitItems(outfitItems);
  const isMale = gender === "male";

  const isEthnic =
    ["wedding", "festive", "traditional_day"].includes(occasion) ||
    outfitItems.some((i) =>
      ["saree", "lehenga", "kurta", "kurti", "indo_western"].includes(i.category)
    );
  const isFormal = ["office", "internship"].includes(occasion);
  const isDressy = ["party", "date"].includes(occasion);
  const hasFootwear = outfitItems.some((i) => i.category === "footwear");

  const rawCandidates: MissingProductSuggestion[] = [];

  if (isEthnic) {
    if (!hasFootwear) {
      rawCandidates.push(
        isMale
          ? {
              category: "footwear",
              product_name: "Classic brown leather loafers",
              color: "brown",
              style: "classic",
              keywords: ["loafers", "shoes", "footwear", "festive", "classic"],
              reason: "Polishes ethnic silhouettes with comfortable structure.",
            }
          : {
              category: "footwear",
              product_name: "Embroidered beige juttis or heels",
              color: "beige",
              style: "ethnic",
              keywords: ["juttis", "heels", "ethnic", "footwear", occasion],
              reason: "Grounds ethnic and Indo-western silhouettes comfortably.",
            }
      );
    }
    if (!isMale) {
      rawCandidates.push({
        category: "jewelry",
        product_name: "Minimal gold earrings",
        color: "gold",
        style: "ethnic",
        keywords: ["earrings", "jhumka", "gold", "jewelry", "festive", occasion],
        reason: "Adds warm metallic polish near the neckline.",
      });
      rawCandidates.push({
        category: "bags",
        product_name: "Festive potli or evening bag",
        color: "gold",
        style: "ethnic",
        keywords: ["potli", "bag", "handbag", "festive", "ethnic", occasion],
        reason: "Complements traditional textures while holding essentials.",
      });
    } else {
      rawCandidates.push({
        category: "watches",
        product_name: "Classic leather strap watch",
        color: "brown",
        style: "classic",
        keywords: ["watch", "classic", "strap", occasion],
        reason: "Adds subtle metallic polish to festive wear.",
      });
    }
  } else if (isDressy) {
    if (!hasFootwear) {
      rawCandidates.push(
        isMale
          ? {
              category: "footwear",
              product_name: "Classic leather dress shoes",
              color: "black",
              style: "classic",
              keywords: ["shoes", "loafers", "formal", "footwear", occasion],
              reason: "Sharpens evening proportions cleanly.",
            }
          : {
              category: "footwear",
              product_name: `${anchorColor === "white" ? "beige" : "black"} block heels`,
              color: anchorColor === "white" ? "beige" : "black",
              style: "chic",
              keywords: ["heels", "block heels", "footwear", occasion, "evening"],
              reason: "Elevates the silhouette while staying steady through the evening.",
            }
      );
    }
    if (!isMale) {
      rawCandidates.push({
        category: "jewelry",
        product_name: "Minimal statement earrings",
        color: "silver",
        style: "minimal",
        keywords: ["earrings", "minimal", "jewelry", occasion, "evening"],
        reason: "Brings understated light to the look without adding clutter.",
      });
      rawCandidates.push({
        category: "bags",
        product_name: "Small black evening handbag",
        color: "black",
        style: "minimal",
        keywords: ["handbag", "bag", "shoulder bag", "party", "date", "chic"],
        reason: "Anchors the palette without overpowering the outfit.",
      });
    } else {
      rawCandidates.push({
        category: "watches",
        product_name: "Minimal leather dress watch",
        color: "black",
        style: "classic",
        keywords: ["watch", "minimal", "classic", occasion],
        reason: "Adds clean evening polish to the wrist line.",
      });
      rawCandidates.push({
        category: "belts",
        product_name: "Classic leather belt",
        color: "black",
        style: "classic",
        keywords: ["belt", "leather", "classic", occasion],
        reason: "Ties tailored trousers and footwear together.",
      });
    }
  } else if (isFormal) {
    if (!hasFootwear) {
      rawCandidates.push({
        category: "footwear",
        product_name: "Classic structured loafers",
        color: "black",
        style: "classic",
        keywords: ["loafers", "shoes", "footwear", "office", "formal", "classic"],
        reason: "Adds a clean, structured finish suited for work settings.",
      });
    }
    rawCandidates.push({
      category: "watches",
      product_name: "Minimal leather strap watch",
      color: "brown",
      style: "classic",
      keywords: ["watch", "minimal", "classic", "office", "formal"],
      reason: "Completes the wrist line with refined everyday structure.",
    });
    rawCandidates.push({
      category: "belts",
      product_name: "Structured leather belt",
      color: "black",
      style: "classic",
      keywords: ["belt", "leather", "office", "formal", "minimal"],
      reason: "Defines the waistline and sharpens tailored proportions.",
    });
    if (!isMale) {
      rawCandidates.push({
        category: "bags",
        product_name: "Structured everyday tote bag",
        color: "beige",
        style: "minimal",
        keywords: ["tote", "bag", "handbag", "office", "structured"],
        reason: "Balances tailored silhouettes with practical work carry.",
      });
    }
  } else {
    // College / Casual / Travel
    if (!hasFootwear) {
      rawCandidates.push({
        category: "footwear",
        product_name: "Clean minimal sneakers",
        color: "white",
        style: "casual",
        keywords: ["sneakers", "footwear", "casual", "college", "everyday", occasion],
        reason: "Keeps the outfit versatile and comfortable for daily movement.",
      });
    }
    if (!isMale) {
      rawCandidates.push({
        category: "bags",
        product_name: "Minimal everyday shoulder bag",
        color: "beige",
        style: "minimal",
        keywords: ["bag", "handbag", "tote", "crossbody", "college", "everyday", occasion],
        reason: "Balances relaxed proportions with easy everyday carry.",
      });
    }
    rawCandidates.push({
      category: "watches",
      product_name: "Minimal everyday watch",
      color: "brown",
      style,
      keywords: ["watch", "minimal", "everyday", "college", occasion],
      reason: "Adds a quiet polished detail without over-accessorizing.",
    });
  }

  return filterOutOwnedSuggestions(
    rawCandidates,
    options.wardrobeItems,
    outfitItems
  ).slice(0, 3);
}
