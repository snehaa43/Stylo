import { afterEach, describe, expect, it } from "vitest";
import {
  buildDeterministicStyleDnaAnalysis,
  STYLE_DNA_QUESTIONS,
} from "@/features/style-dna/questionnaire-data";
import {
  analyzeStyleDnaQuestionnaireWithGemini,
  clearGeminiCacheForTest,
  setGeminiTransportForTest,
} from "@/lib/gemini/service";
import { styleDnaQuestionnairePayloadSchema } from "@/lib/validations/style-dna";
import type { StyleDnaQuestionnairePayload } from "@/types/domain";

const SAMPLE_PAYLOAD: StyleDnaQuestionnairePayload = {
  questionnaireVersion: "1.0",
  responses: {
    fashionAesthetic: "MINIMALIST",
    colourPreference: "NEUTRAL",
    clothingFit: "RELAXED",
    lifestyle: "COLLEGE_STUDENT",
    stylingPriority: "COMFORT",
    experimentationLevel: "OCCASIONAL",
    outfitPreference: "TOPS_AND_JEANS",
    inspirationSource: "PINTEREST",
    trendApproach: "BALANCED",
    primaryGoal: "WARDROBE_STYLING",
  },
};

afterEach(() => {
  setGeminiTransportForTest(null);
  clearGeminiCacheForTest();
});

describe("Style DNA 10-question specification", () => {
  it("defines exactly 10 questions with exactly 4 unique option IDs each", () => {
    expect(STYLE_DNA_QUESTIONS).toHaveLength(10);
    for (const q of STYLE_DNA_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      const uniqueIds = new Set(q.options.map((o) => o.id));
      expect(uniqueIds.size).toBe(4);
    }
  });

  it("validates the exact response schema and rejects display labels or missing answers", () => {
    const valid = styleDnaQuestionnairePayloadSchema.safeParse(SAMPLE_PAYLOAD);
    expect(valid.success).toBe(true);

    const invalidLabel = styleDnaQuestionnairePayloadSchema.safeParse({
      questionnaireVersion: "1.0",
      responses: {
        ...SAMPLE_PAYLOAD.responses,
        fashionAesthetic: "Minimalist", // Display label instead of MINIMALIST ID
      },
    });
    expect(invalidLabel.success).toBe(false);

    const missingField = styleDnaQuestionnairePayloadSchema.safeParse({
      questionnaireVersion: "1.0",
      responses: {
        fashionAesthetic: "MINIMALIST",
      },
    });
    expect(missingField.success).toBe(false);
  });

  it("returns structured Gemini Style DNA analysis when Gemini responds with valid JSON", async () => {
    setGeminiTransportForTest(async () => ({
      text: JSON.stringify({
        primaryAesthetic: {
          title: "Refined Campus Minimalist",
          description:
            "Clean everyday silhouettes centred on understated neutral styling.",
        },
        secondaryInfluences: [
          "Comfort-first everyday ease",
          "Balanced classic-meets-current approach",
        ],
        preferredColourPalette: {
          paletteName: "Monochrome Neutrals",
          shades: ["Black", "White", "Beige", "Grey", "Cream"],
          guidance: "Keep outfits tonal with crisp light-and-dark balance.",
        },
        preferredSilhouettes: {
          fitFocus: "Natural Relaxed Fit",
          shapes: ["Easy tees & tops", "Straight-leg denim"],
          guidance: "Prioritise breathable relaxed cuts for campus commutes.",
        },
        fashionPersonality: {
          archetype: "Intentional Minimalist",
          summary:
            "Practical, composed and occasionally curious about fresh accents.",
        },
        stylingStrengths: [
          "Effortless neutral mixing",
          "Strong everyday practicality for college routines",
          "Focused goal of maximizing owned wardrobe pieces",
        ],
        outfitRecommendations: [
          {
            title: "Relaxed Campus Neutral Base",
            occasion: "College classes",
            description:
              "Pair a clean relaxed neutral top with comfortable straight denim for easy movement.",
          },
          {
            title: "Balanced Layering Formula",
            occasion: "Casual outings",
            description:
              "Anchor a simple monochrome base with one subtle seasonal accent.",
          },
        ],
        overallSummary:
          "Your Style DNA blends Minimalist restraint with relaxed neutral comfort built for college days.",
      }),
    }));

    const result = await analyzeStyleDnaQuestionnaireWithGemini(SAMPLE_PAYLOAD);
    expect(result.source).toBe("gemini");
    expect(result.primaryAesthetic.title).toBe("Refined Campus Minimalist");
    expect(result.outfitRecommendations).toHaveLength(2);
  });

  it("falls back cleanly to deterministic grounded analysis when Gemini errors or returns malformed JSON", async () => {
    setGeminiTransportForTest(async () => ({
      text: "not valid json {{{",
    }));

    const result = await analyzeStyleDnaQuestionnaireWithGemini(SAMPLE_PAYLOAD);
    const deterministic = buildDeterministicStyleDnaAnalysis(SAMPLE_PAYLOAD);

    expect(result.source).toBe("fallback");
    expect(result.primaryAesthetic.title).toBe(
      deterministic.primaryAesthetic.title
    );
    expect(result.preferredColourPalette.shades).toContain("Beige");
    expect(result.stylingStrengths.length).toBeGreaterThanOrEqual(3);
  });
});
