import { z } from "zod";
import {
  QUESTIONNAIRE_AESTHETIC_IDS,
  QUESTIONNAIRE_COLOUR_IDS,
  QUESTIONNAIRE_EXPERIMENTATION_IDS,
  QUESTIONNAIRE_FIT_IDS,
  QUESTIONNAIRE_GOAL_IDS,
  QUESTIONNAIRE_INSPIRATION_IDS,
  QUESTIONNAIRE_LIFESTYLE_IDS,
  QUESTIONNAIRE_OUTFIT_IDS,
  QUESTIONNAIRE_PRIORITY_IDS,
  QUESTIONNAIRE_TREND_IDS,
} from "@/types/domain";

export const styleDnaSchema = z.object({
  preferredStyles: z.array(z.string().trim().min(1).max(60)).max(20),
  preferredColors: z.array(z.string().trim().min(1).max(40)).max(20),
  preferredFits: z.array(z.string().trim().min(1).max(40)).max(12),
  dislikedStyles: z.array(z.string().trim().min(1).max(60)).max(20),
  comfortPreferences: z.array(z.string().trim().min(1).max(60)).max(12),
  summary: z.string().trim().max(600).nullable().optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const stylePreferenceSignalSchema = z.object({
  preferenceType: z.enum([
    "style",
    "color",
    "fit",
    "inspiration",
    "outfit_feedback",
    "constraint",
  ]),
  preferenceValue: z.string().trim().min(1).max(120),
  sentiment: z.enum(["like", "dislike", "neutral"]).default("like"),
  source: z.enum(["onboarding", "discover", "stylist", "manual"]),
});

export const styleDnaQuestionnaireResponsesSchema = z.object({
  fashionAesthetic: z.enum(QUESTIONNAIRE_AESTHETIC_IDS),
  colourPreference: z.enum(QUESTIONNAIRE_COLOUR_IDS),
  clothingFit: z.enum(QUESTIONNAIRE_FIT_IDS),
  lifestyle: z.enum(QUESTIONNAIRE_LIFESTYLE_IDS),
  stylingPriority: z.enum(QUESTIONNAIRE_PRIORITY_IDS),
  experimentationLevel: z.enum(QUESTIONNAIRE_EXPERIMENTATION_IDS),
  outfitPreference: z.enum(QUESTIONNAIRE_OUTFIT_IDS),
  inspirationSource: z.enum(QUESTIONNAIRE_INSPIRATION_IDS),
  trendApproach: z.enum(QUESTIONNAIRE_TREND_IDS),
  primaryGoal: z.enum(QUESTIONNAIRE_GOAL_IDS),
});

export const styleDnaQuestionnairePayloadSchema = z.object({
  questionnaireVersion: z.literal("1.0"),
  responses: styleDnaQuestionnaireResponsesSchema,
});

export const styleDnaAiAnalysisOutputSchema = z.object({
  primaryAesthetic: z.object({
    title: z.string().trim().min(2).max(80),
    description: z.string().trim().min(10).max(450),
  }),
  secondaryInfluences: z.array(z.string().trim().min(2).max(100)).min(1).max(5),
  preferredColourPalette: z.object({
    paletteName: z.string().trim().min(2).max(80),
    shades: z.array(z.string().trim().min(2).max(40)).min(2).max(8),
    guidance: z.string().trim().min(10).max(400),
  }),
  preferredSilhouettes: z.object({
    fitFocus: z.string().trim().min(2).max(80),
    shapes: z.array(z.string().trim().min(2).max(100)).min(1).max(6),
    guidance: z.string().trim().min(10).max(400),
  }),
  fashionPersonality: z.object({
    archetype: z.string().trim().min(2).max(80),
    summary: z.string().trim().min(10).max(450),
  }),
  stylingStrengths: z.array(z.string().trim().min(4).max(180)).min(2).max(6),
  outfitRecommendations: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(90),
        occasion: z.string().trim().min(2).max(60),
        description: z.string().trim().min(10).max(350),
      })
    )
    .min(2)
    .max(4),
  overallSummary: z.string().trim().min(15).max(550),
});

export type StyleDnaInput = z.infer<typeof styleDnaSchema>;
export type StylePreferenceSignalInput = z.infer<
  typeof stylePreferenceSignalSchema
>;
export type StyleDnaQuestionnaireInput = z.infer<
  typeof styleDnaQuestionnairePayloadSchema
>;
