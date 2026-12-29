import { z } from "zod";
import { OCCASIONS } from "@/types/domain";
import { missingProductSuggestionSchema } from "@/lib/validations/affiliate";

export const recommendOutfitsSchema = z.object({
  occasion: z.enum(OCCASIONS),
  style: z.string().trim().max(60).optional(),
  weatherOverride: z.string().trim().max(120).nullable().optional(),
  comfort: z.string().trim().max(80).nullable().optional(),
  commute: z.string().trim().max(80).nullable().optional(),
  extraRequirements: z.string().trim().max(300).nullable().optional(),
  location: z.string().trim().max(80).nullable().optional(),
  count: z.number().int().min(1).max(4).default(3),
});

export const explainOutfitSchema = z.object({
  outfitId: z.string().trim().min(1).max(100),
});

export const refineOutfitSchema = z.object({
  outfitId: z.string().trim().min(1).max(100),
  instruction: z
    .string()
    .trim()
    .min(2, "Tell Stylo how you want to adjust this outfit.")
    .max(300),
  replaceItemId: z.string().trim().min(1).max(100).optional(),
});

export const saveOutfitSchema = z.object({
  name: z.string().trim().min(2).max(120),
  occasion: z.string().trim().min(1).max(60),
  style: z.string().trim().min(1).max(60),
  explanation: z.string().trim().min(2).max(800),
  stylingTip: z.string().trim().max(400).nullable().optional(),
  itemIds: z.array(z.string().trim().min(1)).min(1).max(8),
  contextUsed: z.record(z.unknown()).optional(),
  isSaved: z.boolean().default(true),
});

export const outfitUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  isSaved: z.boolean().optional(),
  itemIds: z.array(z.string().trim().min(1)).min(1).max(8).optional(),
  explanation: z.string().trim().min(2).max(800).optional(),
  stylingTip: z.string().trim().max(400).nullable().optional(),
});

export const outfitFeedbackSchema = z.object({
  outfitId: z.string().trim().min(1).max(100),
  feedbackType: z.enum(["like", "dislike", "save", "reject"]),
  comment: z.string().trim().max(400).nullable().optional(),
});

/**
 * Strict response contract matching Stylo PRD §10.4.
 */
export const geminiOutfitResponseSchema = z.object({
  outfits: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(200),
        itemIds: z.array(z.string().trim().min(1)).min(1).max(8),
        occasion: z.string().trim().min(1).max(100),
        style: z.string().trim().min(1).max(100),
        explanation: z.string().trim().min(4).max(1600),
        stylingTip: z
          .string()
          .trim()
          .max(600)
          .nullish()
          .transform((v) => v ?? ""),
      })
    )
    .min(1)
    .max(8),
  missingProducts: z
    .array(missingProductSuggestionSchema)
    .max(5)
    .optional()
    .default([]),
});

export type RecommendOutfitsInput = z.infer<typeof recommendOutfitsSchema>;
export type RefineOutfitInput = z.infer<typeof refineOutfitSchema>;
export type SaveOutfitInput = z.infer<typeof saveOutfitSchema>;
export type OutfitFeedbackInput = z.infer<typeof outfitFeedbackSchema>;
