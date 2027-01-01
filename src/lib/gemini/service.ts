import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  buildDeterministicStyleDnaAnalysis,
  STYLE_DNA_QUESTIONS,
} from "@/features/style-dna/questionnaire-data";
import {
  buildDeterministicMissingProducts,
  filterOutOwnedSuggestions,
} from "@/lib/affiliate/matcher";
import {
  buildDeterministicFallbackOutfits,
  validateRecommendedOutfits,
  type CandidateCombination,
  type RecommendationContext,
} from "@/lib/recommendations/engine";
import { recordGeminiUsageLog } from "@/lib/usage/tracker";
import { missingProductsResponseSchema } from "@/lib/validations/affiliate";
import { styleDnaAiAnalysisOutputSchema } from "@/lib/validations/style-dna";
import { geminiOutfitResponseSchema } from "@/lib/validations/stylist";
import { clothingAnalysisOutputSchema } from "@/lib/validations/wardrobe";
import {
  WARDROBE_CATEGORIES,
  type ClothingAnalysisResult,
  type GeminiOutfitCandidate,
  type MissingProductSuggestion,
  type Outfit,
  type OutfitCheckResult,
  type OutfitRescueResult,
  type SmartBuyReport,
  type StyleDnaAiAnalysis,
  type StyleDnaQuestionnairePayload,
  type StyleProfile,
  type WardrobeItem,
} from "@/types/domain";

/**
 * Model identifier is read strictly from server-side config (`GEMINI_MODEL`).
 * Verify the default placeholder against the official Gemini model docs before
 * production release (PRD §4.2, docs/MANUAL_SETUP.md).
 */
export function getConfiguredGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export interface GeminiCallRequest {
  model: string;
  systemInstruction: string;
  prompt: string;
  image?: { mimeType: string; base64Data: string };
  timeoutMs: number;
}

export interface GeminiCallResponse {
  text: string;
  tokenUsage?: { promptTokens?: number; outputTokens?: number };
}

export type GeminiTransport = (
  req: GeminiCallRequest
) => Promise<GeminiCallResponse>;

async function defaultGeminiTransport(
  req: GeminiCallRequest
): Promise<GeminiCallResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const ai = new GoogleGenAI({ apiKey });

  const contents = req.image
    ? [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: req.image.mimeType,
                data: req.image.base64Data,
              },
            },
            { text: req.prompt },
          ],
        },
      ]
    : req.prompt;

  const generatePromise = ai.models.generateContent({
    model: req.model,
    contents,
    config: {
      systemInstruction: req.systemInstruction,
      responseMimeType: "application/json",
      temperature: 0.4,
    },
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), req.timeoutMs);
  });

  const response = await Promise.race([generatePromise, timeoutPromise]);
  return {
    text: response.text ?? "",
    tokenUsage: {
      promptTokens: response.usageMetadata?.promptTokenCount,
      outputTokens: response.usageMetadata?.candidatesTokenCount,
    },
  };
}

let activeTransport: GeminiTransport = defaultGeminiTransport;

export function setGeminiTransportForTest(transport: GeminiTransport | null) {
  activeTransport = transport ?? defaultGeminiTransport;
}

// Simple TTL response cache keyed by context + wardrobe hash (PRD §10.5)
const responseCache = new Map<
  string,
  { expiresAt: number; value: unknown }
>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export function clearGeminiCacheForTest() {
  responseCache.clear();
}

function getCache<T>(key: string): T | null {
  const hit = responseCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return hit.value as T;
}

function setCache(key: string, value: unknown) {
  if (responseCache.size > 200) {
    responseCache.clear();
  }
  responseCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
}

/**
 * Structured observability logger (PRD §10.5, §12.1): logs model, operation,
 * latency, token usage, and high-level status — NEVER private image data,
 * prompts, or API secrets.
 */
function logAiTelemetry(entry: {
  operation: string;
  model: string;
  latencyMs: number;
  status: "ok" | "fallback" | "error";
  tokenUsage?: { promptTokens?: number; outputTokens?: number };
  errorCode?: string;
  issues?: string[];
}) {
  if (process.env.NODE_ENV === "test") return;
  console.info(JSON.stringify({ service: "stylo-gemini", ...entry }));
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced ? fenced[1]!.trim() : trimmed;
}

async function callStructuredJson<T>(options: {
  operation: string;
  userId?: string | null;
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  image?: { mimeType: string; base64Data: string };
  timeoutMs?: number;
  maxRetries?: number;
}): Promise<{ ok: true; data: T } | { ok: false; errorCode: string }> {
  const model = getConfiguredGeminiModel();
  const timeoutMs = options.timeoutMs ?? 25_000;
  const maxRetries = options.maxRetries ?? 1;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const started = Date.now();
    try {
      const res = await activeTransport({
        model,
        systemInstruction: options.systemInstruction,
        prompt: options.prompt,
        image: options.image,
        timeoutMs,
      });

      const latencyMs = Date.now() - started;
      const parsedJson: unknown = JSON.parse(extractJsonText(res.text));
      const validated = options.schema.safeParse(parsedJson);
      if (validated.success) {
        logAiTelemetry({
          operation: options.operation,
          model,
          latencyMs,
          status: "ok",
          tokenUsage: res.tokenUsage,
        });
        void recordGeminiUsageLog({
          userId: options.userId,
          operation: options.operation,
          model,
          status: "ok",
          promptTokens: res.tokenUsage?.promptTokens,
          outputTokens: res.tokenUsage?.outputTokens,
          latencyMs,
        });
        return { ok: true, data: validated.data };
      }

      logAiTelemetry({
        operation: options.operation,
        model,
        latencyMs,
        status: "error",
        errorCode: "SCHEMA_VALIDATION_FAILED",
        issues: validated.error.issues
          .slice(0, 4)
          .map((i) => `${i.path.join(".") || "root"}: ${i.message}`),
      });
      void recordGeminiUsageLog({
        userId: options.userId,
        operation: options.operation,
        model,
        status: "error",
        promptTokens: res.tokenUsage?.promptTokens,
        outputTokens: res.tokenUsage?.outputTokens,
        latencyMs,
        errorCode: "SCHEMA_VALIDATION_FAILED",
      });
    } catch (err) {
      const latencyMs = Date.now() - started;
      const code = err instanceof Error ? err.message : "UNKNOWN_GEMINI_ERROR";
      logAiTelemetry({
        operation: options.operation,
        model,
        latencyMs,
        status: "error",
        errorCode: code.slice(0, 60),
      });
      void recordGeminiUsageLog({
        userId: options.userId,
        operation: options.operation,
        model,
        status: "error",
        latencyMs,
        errorCode: code.slice(0, 60),
      });
      if (code === "GEMINI_API_KEY_MISSING") {
        return { ok: false, errorCode: code };
      }
    }
  }

  return { ok: false, errorCode: "GEMINI_FAILED_AFTER_RETRY" };
}

export async function analyzeClothingImageWithGemini(options: {
  mimeType: string;
  base64Data: string;
  hintName?: string;
  userId?: string | null;
}): Promise<ClothingAnalysisResult> {
  const result = await callStructuredJson({
    operation: "clothing_analysis",
    userId: options.userId,
    systemInstruction:
      "You are Stylo's fashion cataloguing assistant. Return strictly JSON matching the requested schema. Support Indian ethnic and western clothing categories accurately. If uncertain, set confidence to 'low' and explain uncertainty in notes.",
    prompt: `Analyze this clothing image and extract JSON with keys: name, category (one of: ${WARDROBE_CATEGORIES.join(", ")}), subcategory (string or null), color, pattern, style, fit, occasions (array from college, office, internship, casual, party, date, wedding, festive, traditional_day, travel), confidence ("high"|"medium"|"low"), notes.${options.hintName ? ` User hint: ${options.hintName}` : ""}`,
    schema: clothingAnalysisOutputSchema,
    image: { mimeType: options.mimeType, base64Data: options.base64Data },
  });

  if (result.ok) {
    return {
      ...result.data,
      subcategory: result.data.subcategory ?? null,
    };
  }

  return {
    name: options.hintName?.trim() || "New Wardrobe Item",
    category: "tops",
    subcategory: null,
    color: "neutral",
    pattern: "solid",
    style: "minimal",
    fit: "regular",
    occasions: ["casual"],
    confidence: "low",
    notes:
      "Automatic image analysis is currently unavailable. Please review and fill in the item details manually before saving.",
    isFallback: true,
  };
}

export async function reasonOutfitsWithGemini(options: {
  candidates: CandidateCombination[];
  eligibleItems: WardrobeItem[];
  allWardrobeItems?: WardrobeItem[];
  context: RecommendationContext;
  styleProfile: StyleProfile | null;
  userGender?: string | null;
  userId?: string | null;
  limit: number;
}): Promise<{
  outfits: GeminiOutfitCandidate[];
  missingProducts: MissingProductSuggestion[];
  usedFallback: boolean;
}> {
  if (options.candidates.length === 0) {
    return { outfits: [], missingProducts: [], usedFallback: false };
  }

  const ownedInventory = options.allWardrobeItems ?? options.eligibleItems;

  const cacheKey = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        op: "recommend_v2",
        context: options.context,
        limit: options.limit,
        candidateIds: options.candidates.map((c) => c.itemIds),
        ownedSignature: ownedInventory
          .filter((i) => i.status !== "archived")
          .map((i) => `${i.category}:${i.color}:${i.name}`)
          .slice(0, 40),
        userGender: options.userGender ?? null,
        style: options.styleProfile?.updatedAt ?? "none",
      })
    )
    .digest("hex");

  const cached = getCache<{
    outfits: GeminiOutfitCandidate[];
    missingProducts: MissingProductSuggestion[];
    usedFallback: boolean;
  }>(cacheKey);
  if (cached) {
    void recordGeminiUsageLog({
      userId: options.userId,
      operation: "outfit_recommendation",
      model: getConfiguredGeminiModel(),
      status: "cache_hit",
      latencyMs: 0,
    });
    return cached;
  }

  const compactCandidates = options.candidates.map((c) => ({
    candidateId: c.id,
    itemIds: c.itemIds,
    items: c.items.map((i) => ({
      id: i.id,
      name: i.name,
      category: i.category,
      color: i.color,
      style: i.style,
      fit: i.fit,
    })),
    ruleScore: c.score,
  }));

  const ownedSummary = ownedInventory
    .filter((i) => i.status !== "archived")
    .slice(0, 50)
    .map((i) => ({
      name: i.name,
      category: i.category,
      subcategory: i.subcategory,
      color: i.color,
      style: i.style,
    }));

  const prompt = JSON.stringify({
    instruction: `Select up to ${options.limit} best outfits strictly using ONLY the provided itemIds. NEVER invent new item IDs. Also identify ONLY the 2 to 3 highest-impact complementary missing products (never a generic list of all accessory types) tailored specifically to the "${options.context.occasion}" occasion and chosen outfit that are NOT already owned in existingWardrobe or already included in the outfits. Return JSON matching { "outfits": [{ "name", "itemIds", "occasion", "style", "explanation", "stylingTip" }], "missingProducts": [{ "category", "product_name", "color", "style", "keywords", "reason" }] }.`,
    context: options.context,
    userGender: options.userGender ?? null,
    stylePreferences: options.styleProfile
      ? {
          preferredStyles: options.styleProfile.preferredStyles,
          preferredColors: options.styleProfile.preferredColors,
          preferredFits: options.styleProfile.preferredFits,
          comfortPreferences: options.styleProfile.comfortPreferences,
          dislikedStyles: options.styleProfile.dislikedStyles,
        }
      : null,
    existingWardrobe: ownedSummary,
    validCandidates: compactCandidates,
  });

  // Up to 2 attempts if Gemini hallucinates any item ID
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await callStructuredJson({
      operation: "outfit_recommendation",
      userId: options.userId,
      systemInstruction:
        "You are Stylo's personal fashion stylist. Only reference itemIds present in validCandidates. For missingProducts (max 5), suggest only genuinely complementary items not present in existingWardrobe or the chosen outfits. Never invent prices, brands, or product URLs. Provide clear, honest explanations.",
      prompt,
      schema: geminiOutfitResponseSchema,
      maxRetries: 0,
    });

    if (!result.ok) break;

    const verified = validateRecommendedOutfits(
      result.data.outfits,
      options.eligibleItems
    ).slice(0, options.limit);

    if (verified.length > 0) {
      const selectedItemIds = new Set(verified.flatMap((o) => o.itemIds));
      const selectedItems = options.eligibleItems.filter((i) =>
        selectedItemIds.has(i.id)
      );
      const filteredMissing = filterOutOwnedSuggestions(
        result.data.missingProducts ?? [],
        ownedInventory,
        selectedItems
      );
      const payload = {
        outfits: verified,
        missingProducts: filteredMissing,
        usedFallback: false,
      };
      setCache(cacheKey, payload);
      return payload;
    }
  }

  const fallbackOutfits = buildDeterministicFallbackOutfits(
    options.candidates,
    options.context,
    options.limit
  );
  const byId = new Map(options.eligibleItems.map((i) => [i.id, i]));
  const pseudoOutfits = fallbackOutfits.map((o) => ({
    occasion: o.occasion,
    style: o.style,
    items: o.itemIds
      .map((id, idx) => {
        const item = byId.get(id);
        return item
          ? { id: `fb-${idx}`, outfitId: "fb", wardrobeItemId: id, position: idx, item }
          : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null),
  }));

  const fallback = {
    outfits: fallbackOutfits,
    missingProducts: buildDeterministicMissingProducts({
      outfits: pseudoOutfits,
      wardrobeItems: ownedInventory,
      styleProfile: options.styleProfile,
      userGender: options.userGender ?? null,
    }),
    usedFallback: true,
  };
  void recordGeminiUsageLog({
    userId: options.userId,
    operation: "outfit_recommendation",
    model: getConfiguredGeminiModel(),
    status: "fallback",
    latencyMs: 0,
  });
  return fallback;
}

const rescueOutputSchema = z.object({
  summary: z.string().trim().min(4).max(1500),
  wardrobeSuggestions: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(200),
        itemIds: z.array(z.string().trim().min(1)).max(8).default([]),
        explanation: z.string().trim().min(4).max(1200),
        tradeOff: z
          .string()
          .trim()
          .max(600)
          .nullish()
          .transform((v) => v || "Uses pieces currently available in your closet."),
      })
    )
    .max(5)
    .default([]),
  generalSuggestions: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(200),
        explanation: z.string().trim().min(4).max(1200),
        tradeOff: z
          .string()
          .trim()
          .max(600)
          .nullish()
          .transform((v) => v || "General styling advice (not from your wardrobe)."),
      })
    )
    .max(5)
    .default([]),
  followUpPrompt: z
    .string()
    .trim()
    .max(400)
    .nullish()
    .transform((v) => v ?? ""),
});

export async function runOutfitRescueWithGemini(options: {
  question: string;
  occasion?: string | null;
  anchorItem?: WardrobeItem | null;
  availableItems: WardrobeItem[];
  followUpContext?: string | null;
  userId?: string | null;
}): Promise<OutfitRescueResult> {
  const byId = new Map(options.availableItems.map((i) => [i.id, i]));

  const result = await callStructuredJson({
    operation: "outfit_rescue",
    userId: options.userId,
    systemInstruction:
      "You are Stylo's Outfit Rescue assistant. Always separate wardrobeSuggestions (using ONLY itemIds present in availableWardrobe) from generalSuggestions (general styling advice not from the user's closet). Return strictly JSON with exact top-level keys: summary (string), wardrobeSuggestions (array of { title, itemIds, explanation, tradeOff }), generalSuggestions (array of { title, explanation, tradeOff }), followUpPrompt (string).",
    prompt: JSON.stringify({
      instruction:
        'Return strictly JSON matching: { "summary": string, "wardrobeSuggestions": [{ "title": string, "itemIds": string[], "explanation": string, "tradeOff": string }], "generalSuggestions": [{ "title": string, "explanation": string, "tradeOff": string }], "followUpPrompt": string }.',
      question: options.question,
      occasion: options.occasion ?? null,
      followUpContext: options.followUpContext ?? null,
      anchorItemId: options.anchorItem?.id ?? null,
      availableWardrobe: options.availableItems.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
        color: i.color,
        style: i.style,
      })),
    }),
    schema: rescueOutputSchema,
  });

  if (result.ok) {
    const validWardrobeSuggestions = result.data.wardrobeSuggestions
      .map((s) => {
        const items = s.itemIds
          .map((id) => byId.get(id))
          .filter((x): x is WardrobeItem => Boolean(x));
        if (items.length === 0) return null;
        return {
          title: s.title,
          itemIds: items.map((i) => i.id),
          items,
          explanation: s.explanation,
          tradeOff: s.tradeOff,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      summary: result.data.summary,
      wardrobeSuggestions: validWardrobeSuggestions,
      generalSuggestions: result.data.generalSuggestions,
      followUpPrompt:
        result.data.followUpPrompt ||
        "Add a follow-up constraint if you'd like to refine these options.",
    };
  }

  // Honest deterministic fallback
  const fallbackItems = [
    options.anchorItem,
    ...options.availableItems.filter((i) => i.id !== options.anchorItem?.id),
  ]
    .filter((x): x is WardrobeItem => Boolean(x))
    .slice(0, 3);

  return {
    summary: `Rule-based rescue options for "${options.question}" (AI reasoning temporarily unavailable).`,
    wardrobeSuggestions:
      fallbackItems.length > 0
        ? [
            {
              title: options.anchorItem
                ? `Styled around your ${options.anchorItem.name}`
                : "Available items from your wardrobe",
              itemIds: fallbackItems.map((i) => i.id),
              items: fallbackItems,
              explanation: `Pairs your owned ${fallbackItems.map((i) => i.name).join(" + ")}.`,
              tradeOff:
                "Generated with deterministic fallback rules while Gemini is unavailable.",
            },
          ]
        : [],
    generalSuggestions: [
      {
        title: "Keep balance and comfort first",
        explanation:
          "Pair one focal piece with clean neutral staples and comfortable footwear suited to your schedule.",
        tradeOff: "General styling guidance rather than AI-personalized advice.",
      },
    ],
    followUpPrompt: "Refine your question or retry once AI connectivity is available.",
    isFallback: true,
  };
}

const outfitCheckOutputSchema = z.object({
  suitabilitySummary: z.string().trim().min(4).max(1200),
  coordinationNotes: z
    .array(z.string().trim().min(2).max(500))
    .min(1)
    .max(6),
  practicalityNotes: z
    .array(z.string().trim().min(2).max(500))
    .min(1)
    .max(6),
  suggestedAdjustments: z
    .array(z.string().trim().min(2).max(500))
    .max(6)
    .default([]),
  uncertaintyNotes: z
    .string()
    .trim()
    .max(600)
    .nullish()
    .transform(
      (v) =>
        v ||
        "Visual guidance is based only on what is clearly visible in the image and provided context."
    ),
});

export async function evaluateOutfitCheckWithGemini(options: {
  occasion: string;
  contextNotes?: string;
  image?: { mimeType: string; base64Data: string };
  userId?: string | null;
}): Promise<OutfitCheckResult> {
  const result = await callStructuredJson({
    operation: "outfit_reality_check",
    userId: options.userId,
    systemInstruction:
      "You are Stylo's respectful Outfit Reality Check assistant. Give constructive feedback ONLY on visible clothing coordination, practicality, and occasion dress-code suitability. NEVER rate attractiveness, body shape, or personal worth. Explicitly state uncertainty when image details are unclear. Return strictly JSON.",
    prompt: `Evaluate this planned outfit for occasion: ${options.occasion}. Context notes: ${options.contextNotes || "none"}. Return JSON with keys: suitabilitySummary, coordinationNotes (array), practicalityNotes (array), suggestedAdjustments (array), uncertaintyNotes.`,
    schema: outfitCheckOutputSchema,
    image: options.image,
  });

  const disclaimer =
    "Outfit Reality Check provides constructive coordination and practicality feedback — never attractiveness or body-worth ratings — and is not an objective guarantee.";

  if (result.ok) {
    return {
      ...result.data,
      occasion: options.occasion,
      disclaimer,
    };
  }

  return {
    occasion: options.occasion,
    suitabilitySummary: `General checklist for a ${options.occasion.replaceAll("_", " ")} outfit (AI visual review is temporarily unavailable).`,
    coordinationNotes: [
      "Check that colors harmonize and one focal element anchors the look.",
    ],
    practicalityNotes: [
      "Verify footwear comfort, breathable fabrics, and ease of movement for your commute.",
    ],
    suggestedAdjustments: [
      "Keep a lightweight layer handy if indoor AC or evening temperatures drop.",
    ],
    uncertaintyNotes:
      "Visual image analysis could not run right now, so these are general context checks only.",
    disclaimer,
    isFallback: true,
  };
}

const smartBuyNarrativeSchema = z.object({
  reasoning: z.string().trim().min(4).max(1500),
  pattern: z
    .string()
    .trim()
    .max(60)
    .nullish()
    .transform((v) => v || "solid"),
  style: z
    .string()
    .trim()
    .max(80)
    .nullish()
    .transform((v) => v || "minimal"),
});

export async function enrichSmartBuyReportWithGemini(options: {
  baseReport: SmartBuyReport;
  image?: { mimeType: string; base64Data: string };
  userId?: string | null;
}): Promise<SmartBuyReport> {
  const result = await callStructuredJson({
    operation: "smart_buy_reasoning",
    userId: options.userId,
    systemInstruction:
      "You are Stylo's intentional shopping advisor. Explain wardrobe compatibility and duplication clearly without pressuring the user to buy and without inventing prices. Return strictly JSON with keys: reasoning, pattern, style.",
    prompt: JSON.stringify({
      productName: options.baseReport.productName,
      category: options.baseReport.detectedAttributes.category,
      color: options.baseReport.detectedAttributes.color,
      possibleDuplicates: options.baseReport.possibleDuplicates.map(
        (d) => d.itemName
      ),
      estimatedCombinationsUnlocked:
        options.baseReport.estimatedCombinationsUnlocked,
      budgetSummary: options.baseReport.budgetAssessment.summary,
    }),
    schema: smartBuyNarrativeSchema,
    image: options.image,
  });

  if (result.ok) {
    return {
      ...options.baseReport,
      detectedAttributes: {
        ...options.baseReport.detectedAttributes,
        pattern: result.data.pattern,
        style: result.data.style,
      },
      reasoning: result.data.reasoning,
    };
  }

  return { ...options.baseReport, isFallback: true };
}

const normalizedSuggestionKindSchema = z.preprocess((val) => {
  if (typeof val !== "string") return "mixed";
  const norm = val.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (
    norm === "owned_wardrobe" ||
    norm === "owned" ||
    norm === "wardrobe" ||
    norm === "owned_items"
  ) {
    return "owned_wardrobe";
  }
  if (
    norm === "general_advice" ||
    norm === "general" ||
    norm === "advice" ||
    norm === "general_tip"
  ) {
    return "general_advice";
  }
  return "mixed";
}, z.enum(["owned_wardrobe", "general_advice", "mixed"]));

const normalizedReferencedItemIdsSchema = z.preprocess((val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      if (
        entry &&
        typeof entry === "object" &&
        "id" in entry &&
        typeof (entry as { id?: unknown }).id === "string"
      ) {
        return (entry as { id: string }).id.trim();
      }
      return "";
    })
    .filter((id) => id.length > 0)
    .slice(0, 8);
}, z.array(z.string()));

const chatReplySchema = z.object({
  reply: z.string().trim().min(1).max(6000),
  referencedItemIds: normalizedReferencedItemIdsSchema,
  suggestionKind: normalizedSuggestionKindSchema,
});

export async function generateChatReplyWithGemini(options: {
  message: string;
  history: { role: string; content: string }[];
  availableItems: WardrobeItem[];
  styleProfile: StyleProfile | null;
  userId?: string | null;
}): Promise<{
  reply: string;
  referencedItems: WardrobeItem[];
  suggestionKind: "owned_wardrobe" | "general_advice" | "mixed";
  isFallback?: boolean;
}> {
  const byId = new Map(options.availableItems.map((i) => [i.id, i]));

  const styleDnaContext = options.styleProfile
    ? {
        preferredStyles: options.styleProfile.preferredStyles,
        preferredColors: options.styleProfile.preferredColors,
        preferredFits: options.styleProfile.preferredFits,
        dislikedStyles: options.styleProfile.dislikedStyles,
        comfortPreferences: options.styleProfile.comfortPreferences,
        summary: options.styleProfile.summary,
        primaryAesthetic:
          options.styleProfile.questionnaireAnalysis?.primaryAesthetic.title ??
          null,
        fashionPersonality:
          options.styleProfile.questionnaireAnalysis?.fashionPersonality
            .archetype ?? null,
        paletteName:
          options.styleProfile.questionnaireAnalysis?.preferredColourPalette
            .paletteName ?? null,
        fitFocus:
          options.styleProfile.questionnaireAnalysis?.preferredSilhouettes
            .fitFocus ?? null,
      }
    : null;

  const result = await callStructuredJson({
    operation: "stylo_chat",
    userId: options.userId,
    systemInstruction:
      'You are Stylo, a warm, knowledgeable personal fashion companion. Answer the user\'s styling question concisely and helpfully using their Style DNA and availableWardrobe. STRICT RULES: (1) Only reference item IDs that literally exist in availableWardrobe. Never invent wardrobe items or claim the user owns something not in availableWardrobe. (2) Clearly distinguish owned wardrobe pieces from general styling tips. (3) Never comment on body worth or attractiveness. (4) Return strictly valid JSON with exact keys: {"reply": string, "referencedItemIds": string[], "suggestionKind": "owned_wardrobe" | "general_advice" | "mixed"}.',
    prompt: JSON.stringify({
      latestMessage: options.message,
      recentHistory: options.history.slice(-10),
      styleDNA: styleDnaContext,
      availableWardrobe: options.availableItems.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
        subcategory: i.subcategory,
        color: i.color,
        pattern: i.pattern,
        style: i.style,
        fit: i.fit,
        occasions: i.occasions,
      })),
    }),
    schema: chatReplySchema,
  });

  if (result.ok) {
    const uniqueIds = Array.from(new Set(result.data.referencedItemIds));
    const referencedItems = uniqueIds
      .map((id) => byId.get(id))
      .filter((x): x is WardrobeItem => Boolean(x));

    return {
      reply: result.data.reply,
      referencedItems,
      suggestionKind:
        referencedItems.length > 0
          ? result.data.suggestionKind
          : "general_advice",
    };
  }

  // Honest deterministic fallback matching query keywords to owned items
  const lower = options.message.toLowerCase();
  const matched = options.availableItems.filter(
    (item) =>
      lower.includes(item.category.toLowerCase()) ||
      lower.includes(item.color.toLowerCase()) ||
      item.occasions.some((occ) =>
        lower.includes(occ.replaceAll("_", " ").toLowerCase())
      ) ||
      item.name
        .toLowerCase()
        .split(/\s+/)
        .some((word) => word.length > 3 && lower.includes(word))
  );
  const fallbackItems = (
    matched.length > 0 ? matched : options.availableItems
  ).slice(0, 3);

  return {
    reply:
      fallbackItems.length > 0
        ? `AI chat reasoning is temporarily unavailable, so here is a quick suggestion from your wardrobe: consider pairing your ${fallbackItems.map((i) => i.name).join(", ")}. You can also use AI Stylist for full outfit combinations.`
        : "AI chat reasoning is temporarily unavailable right now. Add a few garments to your Digital Wardrobe or retry in a moment.",
    referencedItems: fallbackItems,
    suggestionKind:
      fallbackItems.length > 0 ? "owned_wardrobe" : "general_advice",
    isFallback: true,
  };
}

export async function analyzeStyleDnaQuestionnaireWithGemini(
  payload: StyleDnaQuestionnairePayload,
  userId?: string | null
): Promise<StyleDnaAiAnalysis> {
  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
    .slice(0, 16);
  const cacheKey = `style-dna-q:${hash}`;
  const cached = getCache<StyleDnaAiAnalysis>(cacheKey);
  if (cached) {
    void recordGeminiUsageLog({
      userId,
      operation: "style_dna_questionnaire",
      model: getConfiguredGeminiModel(),
      status: "cache_hit",
      latencyMs: 0,
    });
    return cached;
  }

  // Map option IDs to their exact official questionnaire definitions so Gemini
  // reasons accurately from the user's real choices without inventing details.
  const structuredAnswers = STYLE_DNA_QUESTIONS.map((q) => {
    const selectedId = payload.responses[q.key];
    const selectedOption = q.options.find((opt) => opt.id === selectedId);
    return {
      questionNumber: q.number,
      category: q.category,
      question: q.question,
      selectedOptionId: selectedId,
      selectedOptionDescription: selectedOption?.description ?? selectedId,
    };
  });

  const result = await callStructuredJson({
    operation: "style_dna_questionnaire",
    userId,
    systemInstruction:
      "You are Stylo, an editorial personal fashion analyst. Analyse ONLY the user's 10 questionnaire answers to generate a refined, personalised Style DNA profile. STRICT RULES: Base every insight exclusively on the 10 provided answers. NEVER invent owned wardrobe items, physical attributes, body measurements, age, gender, skin tone, budget, or preferences the user did not provide. Frame outfitRecommendations as conceptual style formulas aligned with their answers, never claiming they own specific garments. Return strictly JSON matching the requested schema.",
    prompt: JSON.stringify({
      questionnaireVersion: payload.questionnaireVersion,
      answers: structuredAnswers,
      requiredJsonSchema: {
        primaryAesthetic: { title: "string", description: "string" },
        secondaryInfluences: ["2 to 4 concise influences derived from answers"],
        preferredColourPalette: {
          paletteName: "string",
          shades: ["3 to 6 shades"],
          guidance: "string",
        },
        preferredSilhouettes: {
          fitFocus: "string",
          shapes: ["2 to 4 silhouette notes"],
          guidance: "string",
        },
        fashionPersonality: { archetype: "string", summary: "string" },
        stylingStrengths: ["3 to 5 strengths grounded in the answers"],
        outfitRecommendations: [
          {
            title: "string",
            occasion: "string",
            description: "Conceptual styling formula grounded in the 10 answers",
          },
        ],
        overallSummary: "2-3 sentence editorial summary of their Style DNA",
      },
    }),
    schema: styleDnaAiAnalysisOutputSchema,
  });

  if (result.ok) {
    const analysis: StyleDnaAiAnalysis = {
      ...result.data,
      generatedAt: new Date().toISOString(),
      source: "gemini",
    };
    setCache(cacheKey, analysis);
    return analysis;
  }

  return buildDeterministicStyleDnaAnalysis(payload);
}

/**
 * Identifies up to 5 missing complementary products for generated outfits when
 * missingProducts were not already returned during the initial outfit-generation
 * Gemini call. Reuses Stylo's structured JSON transport + TTL cache and falls
 * back deterministically if Gemini is unavailable.
 */
export async function detectMissingProductsWithGemini(options: {
  outfits: Outfit[];
  wardrobeItems: WardrobeItem[];
  styleProfile: StyleProfile | null;
  userGender?: string | null;
  occasion?: string | null;
  style?: string | null;
  userId?: string | null;
}): Promise<{
  missingProducts: MissingProductSuggestion[];
  usedFallback: boolean;
}> {
  if (options.outfits.length === 0) {
    return { missingProducts: [], usedFallback: false };
  }

  const outfitItems = options.outfits.flatMap((o) => o.items.map((i) => i.item));
  const activeWardrobe = options.wardrobeItems.filter(
    (i) => i.status !== "archived"
  );

  const cacheKey = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        op: "missing_products",
        outfitIds: options.outfits.map((o) => o.id),
        itemIds: outfitItems.map((i) => i.id),
        occasion: options.occasion ?? options.outfits[0]?.occasion ?? null,
        style: options.style ?? options.outfits[0]?.style ?? null,
        userGender: options.userGender ?? null,
        wardrobeCount: activeWardrobe.length,
        styleUpdatedAt: options.styleProfile?.updatedAt ?? "none",
      })
    )
    .digest("hex");

  const cached = getCache<{
    missingProducts: MissingProductSuggestion[];
    usedFallback: boolean;
  }>(cacheKey);
  if (cached) {
    void recordGeminiUsageLog({
      userId: options.userId,
      operation: "affiliate_missing_products",
      model: getConfiguredGeminiModel(),
      status: "cache_hit",
      latencyMs: 0,
    });
    return cached;
  }

  const result = await callStructuredJson({
    operation: "affiliate_missing_products",
    userId: options.userId,
    systemInstruction:
      "You are Stylo's personal wardrobe stylist. Analyse the generated outfits, Style DNA, occasion, and the user's existing wardrobe to identify ONLY the 2 to 3 highest-impact missing complementary products tailored strictly to this exact occasion and aesthetic (never return a generic list covering every accessory category). STRICT RULES: Match the user's gender if provided. Never suggest items already in the generated outfits or already owned in existingWardrobe. Never fabricate prices, store names, ratings, or URLs. Return strictly JSON matching { \"missingProducts\": [{ \"category\", \"product_name\", \"color\", \"style\", \"keywords\", \"reason\" }] }.",
    prompt: JSON.stringify({
      occasion: options.occasion ?? options.outfits[0]?.occasion ?? "casual",
      aesthetic:
        options.style ??
        options.outfits[0]?.style ??
        options.styleProfile?.preferredStyles[0] ??
        "minimal",
      userGender: options.userGender ?? null,
      styleDna: options.styleProfile
        ? {
            preferredStyles: options.styleProfile.preferredStyles,
            preferredColors: options.styleProfile.preferredColors,
            preferredFits: options.styleProfile.preferredFits,
            dislikedStyles: options.styleProfile.dislikedStyles,
            comfortPreferences: options.styleProfile.comfortPreferences,
            primaryAesthetic:
              options.styleProfile.questionnaireAnalysis?.primaryAesthetic
                ?.title ?? null,
          }
        : null,
      generatedOutfits: options.outfits.map((o) => ({
        name: o.name,
        occasion: o.occasion,
        style: o.style,
        items: o.items.map(({ item }) => ({
          name: item.name,
          category: item.category,
          subcategory: item.subcategory,
          color: item.color,
          style: item.style,
        })),
      })),
      existingWardrobe: activeWardrobe.slice(0, 50).map((i) => ({
        name: i.name,
        category: i.category,
        subcategory: i.subcategory,
        color: i.color,
        style: i.style,
      })),
    }),
    schema: missingProductsResponseSchema,
    maxRetries: 1,
  });

  if (result.ok) {
    const filtered = filterOutOwnedSuggestions(
      result.data.missingProducts,
      options.wardrobeItems,
      outfitItems
    );
    const payload = { missingProducts: filtered, usedFallback: false };
    setCache(cacheKey, payload);
    return payload;
  }

  return {
    missingProducts: buildDeterministicMissingProducts({
      outfits: options.outfits,
      wardrobeItems: options.wardrobeItems,
      styleProfile: options.styleProfile,
      userGender: options.userGender ?? null,
    }),
    usedFallback: true,
  };
}
