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

const CATEGORY_SYNONYMS: Record<string, (typeof WARDROBE_CATEGORIES)[number]> = {
  top: "tops",
  tops: "tops",
  shirt: "tops",
  "t-shirt": "tops",
  tshirt: "tops",
  tee: "tops",
  blouse: "tops",
  tank: "tops",
  camisole: "tops",
  bottom: "bottoms",
  bottoms: "bottoms",
  jeans: "bottoms",
  pants: "bottoms",
  trousers: "bottoms",
  chinos: "bottoms",
  shorts: "bottoms",
  skirt: "bottoms",
  dress: "dresses",
  dresses: "dresses",
  jumpsuit: "dresses",
  gown: "dresses",
  outerwear: "outerwear",
  jacket: "outerwear",
  coat: "outerwear",
  blazer: "outerwear",
  cardigan: "outerwear",
  hoodie: "outerwear",
  sweater: "outerwear",
  overshirt: "outerwear",
  footwear: "footwear",
  shoe: "footwear",
  shoes: "footwear",
  sneakers: "footwear",
  boots: "footwear",
  heels: "footwear",
  sandals: "footwear",
  loafers: "footwear",
  accessories: "accessories",
  accessory: "accessories",
  bag: "accessories",
  handbag: "accessories",
  belt: "accessories",
  necklace: "accessories",
  jewelry: "accessories",
  jewellery: "accessories",
  scarf: "accessories",
  hat: "accessories",
  sunglasses: "accessories",
  kurta: "kurta",
  kurti: "kurti",
  saree: "saree",
  sari: "saree",
  lehenga: "lehenga",
  "indo-western": "indo_western",
  indo_western: "indo_western",
  "ethnic bottoms": "ethnic_bottoms",
  ethnic_bottoms: "ethnic_bottoms",
  palazzo: "ethnic_bottoms",
};

const OCCASION_SET = new Set<string>(OCCASIONS);

export const clothingAnalysisOutputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.preprocess((raw) => {
    if (typeof raw !== "string") return raw;
    const normalized = raw.trim().toLowerCase().replaceAll("-", "_");
    if ((WARDROBE_CATEGORIES as readonly string[]).includes(normalized)) {
      return normalized;
    }
    const lower = raw.trim().toLowerCase();
    return CATEGORY_SYNONYMS[lower] ?? CATEGORY_SYNONYMS[normalized] ?? lower;
  }, z.enum(WARDROBE_CATEGORIES)),
  subcategory: z.string().trim().max(80).nullable().optional(),
  color: z.string().trim().min(2).max(60),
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
  fit: z
    .string()
    .trim()
    .max(60)
    .nullish()
    .transform((v) => v || "regular"),
  occasions: z.preprocess((raw) => {
    if (!Array.isArray(raw)) return ["casual"];
    const valid = raw
      .map((item) =>
        typeof item === "string"
          ? item.trim().toLowerCase().replace(/\s+/g, "_")
          : ""
      )
      .filter((item) => OCCASION_SET.has(item))
      .slice(0, 6);
    return valid.length > 0 ? valid : ["casual"];
  }, z.array(z.enum(OCCASIONS)).max(6)),
  confidence: z.preprocess((raw) => {
    if (typeof raw === "string") {
      const lower = raw.trim().toLowerCase();
      if (lower === "high" || lower === "medium" || lower === "low") {
        return lower;
      }
    }
    return "medium";
  }, z.enum(["high", "medium", "low"])),
  notes: z
    .string()
    .trim()
    .max(800)
    .nullish()
    .transform((v) => v ?? ""),
});

export type WardrobeItemCreateInput = z.infer<typeof wardrobeItemCreateSchema>;
export type WardrobeItemUpdateInput = z.infer<typeof wardrobeItemUpdateSchema>;
