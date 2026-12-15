import { z } from "zod";
import { OCCASIONS } from "@/types/domain";

export const outfitRescueSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Describe your styling problem in a few words.")
    .max(500, "Keep your question under 500 characters."),
  selectedItemId: z.string().trim().max(100).nullable().optional(),
  occasion: z.enum(OCCASIONS).nullable().optional(),
  followUpContext: z.string().trim().max(400).nullable().optional(),
});

export const outfitCheckSchema = z.object({
  occasion: z.enum(OCCASIONS),
  contextNotes: z
    .string()
    .trim()
    .max(400, "Context notes must be 400 characters or fewer.")
    .optional(),
  imagePath: z.string().trim().max(500).optional(),
});

export const weatherQuerySchema = z.object({
  location: z
    .string()
    .trim()
    .min(2, "Enter a city name.")
    .max(80, "Location name is too long.")
    .optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
});

export type OutfitRescueInput = z.infer<typeof outfitRescueSchema>;
export type OutfitCheckInput = z.infer<typeof outfitCheckSchema>;
