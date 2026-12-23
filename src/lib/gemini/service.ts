import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  buildDeterministicStyleDnaAnalysis,
  STYLE_DNA_QUESTIONS,
} from "@/features/style-dna/questionnaire-data";
import {
  buildDeterministicFallbackOutfits,
  validateRecommendedOutfits,
  type CandidateCombination,
  type RecommendationContext,
} from "@/lib/recommendations/engine";
import { styleDnaAiAnalysisOutputSchema } from "@/lib/validations/style-dna";
import { geminiOutfitResponseSchema } from "@/lib/validations/stylist";
import { clothingAnalysisOutputSchema } from "@/lib/validations/wardrobe";
import {
  WARDROBE_CATEGORIES,
  type ClothingAnalysisResult,
  type GeminiOutfitCandidate,
  type OutfitCheckResult,
  type OutfitRescueResult,
  type SmartBuyReport,
  type SmartBuyWebSearchItem,
  type SmartBuyWebSearchResult,
  type SmartBuyWebSource,
  type StyleDnaAiAnalysis,
  type StyleDnaQuestionnairePayload,
  type StyleProfile,
  type WardrobeCategory,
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
  useGoogleSearch?: boolean;
}

export interface GeminiCallResponse {
  text: string;
  tokenUsage?: { promptTokens?: number; outputTokens?: number };
  webSources?: SmartBuyWebSource[];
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
    config: req.useGoogleSearch
      ? {
          systemInstruction: req.systemInstruction,
          tools: [{ googleSearch: {} }],
          temperature: 0.4,
        }
      : {
          systemInstruction: req.systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.4,
        },
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), req.timeoutMs);
  });

  const response = await Promise.race([generatePromise, timeoutPromise]);

  const rawChunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const webSources: SmartBuyWebSource[] = [];
  const seenUrls = new Set<string>();
  for (const chunk of rawChunks) {
    const uri = chunk.web?.uri?.trim();
    if (!uri || (!uri.startsWith("https://") && !uri.startsWith("http://"))) {
      continue;
    }
    if (seenUrls.has(uri)) continue;
    seenUrls.add(uri);
    const title =
      chunk.web?.title?.trim() ||
      chunk.web?.domain?.trim() ||
      new URL(uri).hostname.replace(/^www\./, "");
    webSources.push({ title, url: uri });
  }

  return {
    text: response.text ?? "",
    tokenUsage: {
      promptTokens: response.usageMetadata?.promptTokenCount,
      outputTokens: response.usageMetadata?.candidatesTokenCount,
    },
    webSources: webSources.length > 0 ? webSources : undefined,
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
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1).trim();
  }
  return trimmed;
}

async function callStructuredJson<T>(options: {
  operation: string;
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  image?: { mimeType: string; base64Data: string };
  timeoutMs?: number;
  maxRetries?: number;
  useGoogleSearch?: boolean;
}): Promise<
  | { ok: true; data: T; webSources?: SmartBuyWebSource[] }
  | { ok: false; errorCode: string }
> {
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
        useGoogleSearch: options.useGoogleSearch,
      });

      const parsedJson: unknown = JSON.parse(extractJsonText(res.text));
      const validated = options.schema.safeParse(parsedJson);
      if (validated.success) {
        logAiTelemetry({
          operation: options.operation,
          model,
          latencyMs: Date.now() - started,
          status: "ok",
          tokenUsage: res.tokenUsage,
        });
        return {
          ok: true,
          data: validated.data,
          webSources: res.webSources,
        };
      }

      logAiTelemetry({
        operation: options.operation,
        model,
        latencyMs: Date.now() - started,
        status: "error",
        errorCode: "SCHEMA_VALIDATION_FAILED",
        issues: validated.error.issues
          .slice(0, 4)
          .map((i) => `${i.path.join(".") || "root"}: ${i.message}`),
      });
    } catch (err) {
      const code = err instanceof Error ? err.message : "UNKNOWN_GEMINI_ERROR";
      logAiTelemetry({
        operation: options.operation,
        model,
        latencyMs: Date.now() - started,
        status: "error",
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
}): Promise<ClothingAnalysisResult> {
  const result = await callStructuredJson({
    operation: "clothing_analysis",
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
  context: RecommendationContext;
  styleProfile: StyleProfile | null;
  limit: number;
}): Promise<{ outfits: GeminiOutfitCandidate[]; usedFallback: boolean }> {
  if (options.candidates.length === 0) {
    return { outfits: [], usedFallback: false };
  }

  const cacheKey = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        op: "recommend",
        context: options.context,
        limit: options.limit,
        candidateIds: options.candidates.map((c) => c.itemIds),
        style: options.styleProfile?.updatedAt ?? "none",
      })
    )
    .digest("hex");

  const cached = getCache<{ outfits: GeminiOutfitCandidate[]; usedFallback: boolean }>(
    cacheKey
  );
  if (cached) return cached;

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

  const prompt = JSON.stringify({
    instruction: `Select up to ${options.limit} best outfits strictly using ONLY the provided itemIds. NEVER invent new item IDs. Return JSON matching { "outfits": [{ "name", "itemIds", "occasion", "style", "explanation", "stylingTip" }] }.`,
    context: options.context,
    stylePreferences: options.styleProfile
      ? {
          preferredStyles: options.styleProfile.preferredStyles,
          preferredColors: options.styleProfile.preferredColors,
          preferredFits: options.styleProfile.preferredFits,
          comfortPreferences: options.styleProfile.comfortPreferences,
          dislikedStyles: options.styleProfile.dislikedStyles,
        }
      : null,
    validCandidates: compactCandidates,
  });

  // Up to 2 attempts if Gemini hallucinates any item ID
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await callStructuredJson({
      operation: "outfit_recommendation",
      systemInstruction:
        "You are Stylo's personal fashion stylist. Only reference itemIds present in validCandidates. Provide clear, honest explanations.",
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
      const payload = { outfits: verified, usedFallback: false };
      setCache(cacheKey, payload);
      return payload;
    }
  }

  const fallback = {
    outfits: buildDeterministicFallbackOutfits(
      options.candidates,
      options.context,
      options.limit
    ),
    usedFallback: true,
  };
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
}): Promise<OutfitRescueResult> {
  const byId = new Map(options.availableItems.map((i) => [i.id, i]));

  const result = await callStructuredJson({
    operation: "outfit_rescue",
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
}): Promise<OutfitCheckResult> {
  const result = await callStructuredJson({
    operation: "outfit_reality_check",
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
}): Promise<SmartBuyReport> {
  const result = await callStructuredJson({
    operation: "smart_buy_reasoning",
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
  payload: StyleDnaQuestionnairePayload
): Promise<StyleDnaAiAnalysis> {
  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
    .slice(0, 16);
  const cacheKey = `style-dna-q:${hash}`;
  const cached = getCache<StyleDnaAiAnalysis>(cacheKey);
  if (cached) return cached;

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

function normalizeWardrobeCategory(
  raw: unknown,
  fallback: WardrobeCategory = "tops"
): WardrobeCategory {
  if (typeof raw !== "string") return fallback;
  const cleaned = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if ((WARDROBE_CATEGORIES as readonly string[]).includes(cleaned)) {
    return cleaned as WardrobeCategory;
  }
  if (cleaned.includes("shirt") || cleaned.includes("blouse") || cleaned.includes("top")) {
    return "tops";
  }
  if (cleaned.includes("trouser") || cleaned.includes("pant") || cleaned.includes("jean") || cleaned.includes("skirt")) {
    return "bottoms";
  }
  if (cleaned.includes("jacket") || cleaned.includes("blazer") || cleaned.includes("coat") || cleaned.includes("cardigan")) {
    return "outerwear";
  }
  if (cleaned.includes("shoe") || cleaned.includes("sneaker") || cleaned.includes("loafer") || cleaned.includes("heel") || cleaned.includes("sandal")) {
    return "footwear";
  }
  if (cleaned.includes("dress")) return "dresses";
  if (cleaned.includes("kurti")) return "kurti";
  if (cleaned.includes("kurta")) return "kurta";
  if (cleaned.includes("saree") || cleaned.includes("sari")) return "saree";
  if (cleaned.includes("lehenga")) return "lehenga";
  if (cleaned.includes("indo")) return "indo_western";
  if (cleaned.includes("bag") || cleaned.includes("watch") || cleaned.includes("belt") || cleaned.includes("jewel") || cleaned.includes("scarf") || cleaned.includes("dupatta")) {
    return "accessories";
  }
  return fallback;
}

const webSearchClothingItemSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.unknown(),
  color: z
    .string()
    .trim()
    .max(60)
    .nullish()
    .transform((v) => v || "neutral"),
  style: z
    .string()
    .trim()
    .max(80)
    .nullish()
    .transform((v) => v || "minimal"),
  whyItMatches: z.string().trim().min(4).max(500),
  pairsWithOwnedItemIds: z
    .array(z.string().trim())
    .max(6)
    .nullish()
    .transform((v) => v ?? []),
  searchQuery: z
    .string()
    .trim()
    .max(160)
    .nullish()
    .transform((v) => v || ""),
});

const webSearchClothingResponseSchema = z.object({
  summary: z.string().trim().min(4).max(800),
  items: z.array(webSearchClothingItemSchema).min(1).max(6),
});

function buildGoogleShoppingUrl(query: string): string {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(query)}`;
}

function buildDeterministicWebSearchFallback(options: {
  occasion: string;
  query?: string;
  category?: WardrobeCategory;
  availableItems: WardrobeItem[];
}): SmartBuyWebSearchResult {
  const occasionLabel = options.occasion.trim();
  const lower = occasionLabel.toLowerCase();
  const ownedNames = options.availableItems.slice(0, 2).map((i) => i.name);

  const templates: Array<{
    title: string;
    category: WardrobeCategory;
    color: string;
    style: string;
    whyItMatches: string;
  }> = lower.includes("festive") || lower.includes("wedding") || lower.includes("traditional")
    ? [
        {
          title: "Embroidered Ivory Silk-Blend Kurta",
          category: "kurta",
          color: "ivory",
          style: "festive",
          whyItMatches: `Refined festive piece suited for ${occasionLabel} that elevates neutral bottoms and footwear.`,
        },
        {
          title: "Handwoven Chanderi Stole or Dupatta",
          category: "accessories",
          color: "champagne gold",
          style: "indo_western",
          whyItMatches: `Adds instant festive polish for ${occasionLabel} without duplicating core garments.`,
        },
        {
          title: "Soft Metallic Kolhapuri or Jutti Flats",
          category: "footwear",
          color: "warm bronze",
          style: "festive",
          whyItMatches: `Comfortable occasion footwear that pairs effortlessly with both ethnic and Indo-western looks.`,
        },
        {
          title: "Tailored Bandhgala or Structured Ethnic Jacket",
          category: "outerwear",
          color: "espresso brown",
          style: "indo_western",
          whyItMatches: `Versatile layering piece that dresses up simple silhouettes for ${occasionLabel}.`,
        },
      ]
    : lower.includes("office") || lower.includes("work") || lower.includes("interview") || lower.includes("formal")
      ? [
          {
            title: "Relaxed-Tailored Warm Taupe Linen Blazer",
            category: "outerwear",
            color: "taupe",
            style: "smart_casual",
            whyItMatches: `Polished outer layer for ${occasionLabel} that works over shirts, tops, and kurtis.`,
          },
          {
            title: "High-Waisted Straight Tailored Trousers",
            category: "bottoms",
            color: "charcoal",
            style: "minimal",
            whyItMatches: `Clean, structured foundation for ${occasionLabel} with high repeat versatility.`,
          },
          {
            title: "Crisp Poplin Button-Down Shirt",
            category: "tops",
            color: "off-white",
            style: "old_money",
            whyItMatches: `Timeless staple that creates an effortless, put-together silhouette for ${occasionLabel}.`,
          },
          {
            title: "Minimal Leather Penny Loafers",
            category: "footwear",
            color: "espresso brown",
            style: "minimal",
            whyItMatches: `Refined all-day footwear designed for ${occasionLabel} and commutes.`,
          },
        ]
      : [
          {
            title: "Lightweight Cotton-Linen Overshirt",
            category: "outerwear",
            color: "warm sand",
            style: "minimal",
            whyItMatches: `Easy layering piece suited for ${occasionLabel} that pairs with casual and smart-casual basics.`,
          },
          {
            title: "Straight-Fit Relaxed Wide Trousers",
            category: "bottoms",
            color: "olive brown",
            style: "casual",
            whyItMatches: `Comfortable, balanced silhouette for ${occasionLabel} that complements neutral tops.`,
          },
          {
            title: "Clean Minimal Everyday Leather Sneakers",
            category: "footwear",
            color: "cream",
            style: "minimal",
            whyItMatches: `Versatile footwear option for ${occasionLabel} that works across multiple outfits.`,
          },
          {
            title: "Structured Everyday Crossbody Tote",
            category: "accessories",
            color: "chestnut brown",
            style: "minimal",
            whyItMatches: `Functional finishing touch for ${occasionLabel} that ties neutral outfits together.`,
          },
        ];

  const filtered = options.category
    ? templates.filter((t) => t.category === options.category)
    : templates;

  const chosen =
    filtered.length > 0
      ? filtered
      : [
          {
            title: `${options.query?.trim() || "Versatile"} ${options.category ? options.category.replaceAll("_", " ") : "clothing piece"} for ${occasionLabel}`,
            category: options.category ?? "tops",
            color: "warm neutral",
            style: "minimal",
            whyItMatches: `Selected specifically to match ${occasionLabel} while pairing smoothly with existing staples.`,
          },
          ...templates.slice(0, 3),
        ];

  const items: SmartBuyWebSearchItem[] = chosen.map((item, idx) => {
    const queryText = [options.query?.trim(), item.title, occasionLabel]
      .filter(Boolean)
      .join(" ")
      .trim();
    return {
      id: `web-fallback-${idx + 1}`,
      title: item.title,
      category: item.category,
      color: item.color,
      style: item.style,
      whyItMatches: item.whyItMatches,
      pairsWithOwned: ownedNames,
      searchQuery: queryText,
      shopUrl: buildGoogleShoppingUrl(queryText),
    };
  });

  return {
    occasion: occasionLabel,
    query: options.query?.trim() || null,
    summary: `Curated occasion-matched clothing ideas for ${occasionLabel} with direct web shopping searches (live AI web grounding is temporarily unavailable).`,
    items,
    webSources: [],
    usedWebSearch: false,
    isFallback: true,
  };
}

export async function searchMatchingClothingOnWebWithGemini(options: {
  occasion: string;
  query?: string;
  category?: WardrobeCategory;
  availableItems: WardrobeItem[];
  styleProfile: StyleProfile | null;
}): Promise<SmartBuyWebSearchResult> {
  const byId = new Map(options.availableItems.map((i) => [i.id, i]));
  const occasionLabel = options.occasion.trim();
  const queryHint = options.query?.trim() || "";

  const styleDnaContext = options.styleProfile
    ? {
        preferredStyles: options.styleProfile.preferredStyles,
        preferredColors: options.styleProfile.preferredColors,
        preferredFits: options.styleProfile.preferredFits,
        dislikedStyles: options.styleProfile.dislikedStyles,
        primaryAesthetic:
          options.styleProfile.questionnaireAnalysis?.primaryAesthetic.title ??
          null,
        paletteName:
          options.styleProfile.questionnaireAnalysis?.preferredColourPalette
            .paletteName ?? null,
        fitFocus:
          options.styleProfile.questionnaireAnalysis?.preferredSilhouettes
            .fitFocus ?? null,
      }
    : null;

  const systemInstruction =
    'You are Stylo\'s Smart Buy Web Discovery stylist. Use live web search to find 4 to 6 real, current matching clothing pieces suited for the requested occasion that complement the user\'s existing wardrobe and Style DNA without duplicating what they already own. STRICT RULES: (1) Never invent prices. (2) Only put IDs in pairsWithOwnedItemIds that literally exist in availableWardrobe. (3) Return strictly valid JSON inside a ```json``` block with exact keys: {"summary": string, "items": [{"title": string, "category": string, "color": string, "style": string, "whyItMatches": string, "pairsWithOwnedItemIds": string[], "searchQuery": string}]}.';

  const prompt = JSON.stringify({
    occasion: occasionLabel,
    optionalSearchHint: queryHint || null,
    preferredCategory: options.category ?? "any",
    styleDNA: styleDnaContext,
    availableWardrobe: options.availableItems.map((i) => ({
      id: i.id,
      name: i.name,
      category: i.category,
      color: i.color,
      style: i.style,
      fit: i.fit,
      occasions: i.occasions,
    })),
    allowedCategories: WARDROBE_CATEGORIES,
  });

  // First try Gemini with live Google Search grounding enabled
  let result = await callStructuredJson({
    operation: "smart_buy_web_search",
    systemInstruction,
    prompt,
    schema: webSearchClothingResponseSchema,
    useGoogleSearch: true,
    maxRetries: 0,
    timeoutMs: 28_000,
  });

  let usedWebSearch = result.ok;

  // If grounded search fails (e.g., model does not support search tool), retry standard Gemini
  if (!result.ok && result.errorCode !== "GEMINI_API_KEY_MISSING") {
    usedWebSearch = false;
    result = await callStructuredJson({
      operation: "smart_buy_web_search_standard",
      systemInstruction: systemInstruction.replace(
        "Use live web search to find",
        "Recommend"
      ),
      prompt,
      schema: webSearchClothingResponseSchema,
      useGoogleSearch: false,
      maxRetries: 1,
      timeoutMs: 25_000,
    });
  }

  if (result.ok) {
    const webSources = result.webSources ?? [];

    const items: SmartBuyWebSearchItem[] = result.data.items.map((item, idx) => {
      const normalizedCategory = normalizeWardrobeCategory(
        item.category,
        options.category ?? "tops"
      );
      const pairsWithOwned = Array.from(
        new Set(
          item.pairsWithOwnedItemIds
            .map((id) => byId.get(id)?.name)
            .filter((name): name is string => Boolean(name))
        )
      );
      const searchQuery =
        item.searchQuery || `${item.color} ${item.title} ${occasionLabel}`.trim();

      // Match a verified grounded web source if available
      const titleTokens = item.title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const matchedSource =
        webSources.find((src) =>
          titleTokens.some((tok) => src.title.toLowerCase().includes(tok))
        ) ?? webSources[idx];

      return {
        id: `web-item-${idx + 1}`,
        title: item.title,
        category: normalizedCategory,
        color: item.color,
        style: item.style,
        whyItMatches: item.whyItMatches,
        pairsWithOwned,
        searchQuery,
        shopUrl: buildGoogleShoppingUrl(searchQuery),
        sourceUrl: matchedSource?.url,
        sourceTitle: matchedSource?.title,
      };
    });

    return {
      occasion: occasionLabel,
      query: queryHint || null,
      summary: result.data.summary,
      items,
      webSources,
      usedWebSearch,
    };
  }

  return buildDeterministicWebSearchFallback({
    occasion: occasionLabel,
    query: queryHint || undefined,
    category: options.category,
    availableItems: options.availableItems,
  });
}
