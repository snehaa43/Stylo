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

export type SmartBuyAnalyzeInput = z.infer<typeof smartBuyAnalyzeSchema>;
