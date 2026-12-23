import { z } from "zod";
import { WARDROBE_CATEGORIES } from "@/types/domain";

export const smartBuyAnalyzeSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(2, "Enter a short name for the item you're considering.")
    .max(100),
  categoryHint: z.enum(WARDROBE_CATEGORIES).optional(),
  colorHint: z.string().trim().max(40).optional(),
  price: z
    .number()
    .min(0, "Price cannot be negative.")
    .max(10_000_000)
    .nullable()
    .optional(),
  currency: z.string().trim().min(3).max(6).default("INR"),
  notes: z.string().trim().max(300).optional(),
  imagePath: z.string().trim().max(500).optional(),
});

export const smartBuyDecisionSchema = z.object({
  id: z.string().trim().min(1).max(100),
  status: z.enum(["wishlist", "bought", "skipped", "undecided"]),
});

export const smartBuyWebSearchSchema = z.object({
  occasion: z
    .string()
    .trim()
    .min(2, "Enter or choose an occasion to search for matching pieces.")
    .max(100),
  query: z.string().trim().max(120).optional(),
  category: z.enum(WARDROBE_CATEGORIES).optional(),
});

export type SmartBuyAnalyzeInput = z.infer<typeof smartBuyAnalyzeSchema>;
export type SmartBuyWebSearchInput = z.infer<typeof smartBuyWebSearchSchema>;
