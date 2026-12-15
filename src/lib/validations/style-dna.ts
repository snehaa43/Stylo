import { z } from "zod";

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

export type StyleDnaInput = z.infer<typeof styleDnaSchema>;
export type StylePreferenceSignalInput = z.infer<
  typeof stylePreferenceSignalSchema
>;
