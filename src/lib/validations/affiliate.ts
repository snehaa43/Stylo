import { z } from "zod";

/**
 * Gemini structured output for missing complementary products.
 * Capped at 5 suggestions per outfit-generation flow.
 */
export const missingProductSuggestionSchema = z.object({
  category: z.string().trim().min(2).max(60),
  product_name: z.string().trim().min(2).max(140),
  color: z.string().trim().max(60).default(""),
  style: z.string().trim().max(80).default(""),
  keywords: z
    .array(z.string().trim().min(1).max(40))
    .max(12)
    .default([]),
  reason: z.string().trim().min(4).max(300),
});

export const missingProductsResponseSchema = z.object({
  missingProducts: z
    .array(missingProductSuggestionSchema)
    .max(5)
    .default([]),
});

/**
 * Request body for POST /api/affiliate/recommend.
 * Never accepts or trusts client-supplied affiliate URLs.
 */
export const affiliateRecommendRequestSchema = z.object({
  outfitIds: z
    .array(z.string().trim().min(1).max(100))
    .min(1, "Provide at least one generated outfit ID.")
    .max(6),
  occasion: z.string().trim().max(60).optional(),
  style: z.string().trim().max(60).optional(),
});

/**
 * Request body for POST /api/affiliate/click.
 * Strictly non-PII click telemetry.
 */
export const affiliateClickSchema = z.object({
  productId: z.string().uuid("Invalid product ID."),
  matchedCategory: z.string().trim().max(60).nullable().optional(),
  occasion: z.string().trim().max(60).nullable().optional(),
});

export type MissingProductSuggestionInput = z.infer<
  typeof missingProductSuggestionSchema
>;
export type AffiliateRecommendRequest = z.infer<
  typeof affiliateRecommendRequestSchema
>;
export type AffiliateClickRequest = z.infer<typeof affiliateClickSchema>;
