import { z } from "zod";
import {
  OCCASIONS,
  WARDROBE_CATEGORIES,
  WARDROBE_STATUSES,
} from "@/types/domain";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFileClient(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasValidExt) {
    return {
      valid: false,
      error: "Unsupported file extension. Upload a JPG, PNG, or WebP image.",
    };
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: "Unsupported image format. Please choose a JPEG, PNG, or WebP photo.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "The selected file is empty.",
    };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image must be 5 MB or smaller.",
    };
  }

  return { valid: true };
}

export const wardrobeItemCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Item name must be at least 2 characters.")
    .max(100, "Item name must be 100 characters or fewer."),
  category: z.enum(WARDROBE_CATEGORIES),
  subcategory: z.string().trim().max(60).nullable().optional(),
  color: z
    .string()
    .trim()
    .min(2, "Color is required.")
    .max(40, "Color must be 40 characters or fewer."),
  pattern: z.string().trim().max(40).nullable().optional(),
  style: z.string().trim().max(60).nullable().optional(),
  fit: z.string().trim().max(40).nullable().optional(),
  occasions: z.array(z.enum(OCCASIONS)).max(10).default([]),
  imagePath: z.string().trim().min(1, "An image is required.").max(500),
  status: z.enum(WARDROBE_STATUSES).default("available"),
  isFavorite: z.boolean().default(false),
  price: z
    .number()
    .min(0, "Price cannot be negative.")
    .max(10_000_000)
    .nullable()
    .optional(),
  currency: z.string().trim().min(3).max(6).default("INR"),
  metadata: z.record(z.unknown()).optional(),
});

export const wardrobeItemUpdateSchema = wardrobeItemCreateSchema.partial();

export const clothingAnalysisOutputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.enum(WARDROBE_CATEGORIES),
  subcategory: z.string().trim().max(60).nullable().optional(),
  color: z.string().trim().min(2).max(40),
  pattern: z.string().trim().min(1).max(40),
  style: z.string().trim().min(1).max(60),
  fit: z.string().trim().min(1).max(40),
  occasions: z.array(z.enum(OCCASIONS)).max(6),
  confidence: z.enum(["high", "medium", "low"]),
  notes: z.string().trim().max(400),
});

export type WardrobeItemCreateInput = z.infer<typeof wardrobeItemCreateSchema>;
export type WardrobeItemUpdateInput = z.infer<typeof wardrobeItemUpdateSchema>;
