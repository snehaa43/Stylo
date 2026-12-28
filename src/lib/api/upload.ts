import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from "@/lib/validations/wardrobe";
import type { Database } from "@/types/database";

export const MEDIA_BUCKET = "stylo-media";
const SIGNED_URL_TTL_SECONDS = 60 * 15; // 15 minutes short-lived signed URLs (PRD §12.1)
const SIGNED_URL_CACHE_TTL_MS = 10 * 60 * 1000; // Cache signed URLs for 10 min (< 15 min expiry)
const FALLBACK_GARMENT_IMAGE = "/images/wardrobe/ivory-linen-shirt.svg";

const signedUrlCache = new Map<string, { url: string; expiresAt: number }>();

function getCachedSignedUrl(imagePath: string): string | null {
  const entry = signedUrlCache.get(imagePath);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    signedUrlCache.delete(imagePath);
    return null;
  }
  return entry.url;
}

function setCachedSignedUrl(imagePath: string, url: string) {
  if (signedUrlCache.size > 500) {
    signedUrlCache.clear();
  }
  signedUrlCache.set(imagePath, {
    url,
    expiresAt: Date.now() + SIGNED_URL_CACHE_TTL_MS,
  });
}

export interface ValidatedUpload {
  valid: boolean;
  error?: string;
  buffer?: Buffer;
  extension?: string;
  mimeType?: string;
}

/**
 * Checks binary file magic bytes so renamed non-image payloads are rejected
 * even if the browser MIME header is spoofed (PRD §12.1).
 */
export function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }

  if (mimeType === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

export async function validateUploadedImageServer(
  file: File
): Promise<ValidatedUpload> {
  const lowerName = file.name.toLowerCase();
  const matchedExt = ALLOWED_IMAGE_EXTENSIONS.find((ext) =>
    lowerName.endsWith(ext)
  );
  if (!matchedExt) {
    return {
      valid: false,
      error: "Unsupported file extension. Only JPG, PNG, and WebP images are allowed.",
    };
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: "Unsupported MIME type. Only JPEG, PNG, and WebP images are allowed.",
    };
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image file must be non-empty and 5 MB or smaller.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidImageMagicBytes(buffer, file.type)) {
    return {
      valid: false,
      error: "File content does not match a valid JPEG, PNG, or WebP image.",
    };
  }

  return {
    valid: true,
    buffer,
    extension: matchedExt === ".jpeg" ? ".jpg" : matchedExt,
    mimeType: file.type,
  };
}

export async function uploadUserImage(
  supabase: SupabaseClient<Database>,
  userId: string,
  folder: "wardrobe" | "outfit-check" | "smart-buy",
  validated: Required<Pick<ValidatedUpload, "buffer" | "extension" | "mimeType">>
): Promise<{ storagePath: string; signedUrl: string }> {
  const storagePath = `${userId}/${folder}/${crypto.randomUUID()}${validated.extension}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, validated.buffer, {
      contentType: validated.mimeType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error("Could not store uploaded image.");
  }

  const signedUrl = await resolveMediaUrl(supabase, storagePath);
  return { storagePath, signedUrl };
}

export async function resolveMediaUrl(
  supabase: SupabaseClient<Database>,
  imagePath: string
): Promise<string> {
  if (!imagePath) {
    return FALLBACK_GARMENT_IMAGE;
  }
  if (imagePath.startsWith("/")) {
    return imagePath;
  }

  const cached = getCachedSignedUrl(imagePath);
  if (cached) return cached;

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrl(imagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    return FALLBACK_GARMENT_IMAGE;
  }
  setCachedSignedUrl(imagePath, data.signedUrl);
  return data.signedUrl;
}

/**
 * Resolves many storage paths in ONE batch Supabase Storage call (`createSignedUrls`)
 * instead of N separate HTTP round-trips, with a 10-minute in-memory TTL cache.
 */
export async function resolveMediaUrlsBatch(
  supabase: SupabaseClient<Database>,
  imagePaths: readonly string[]
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const toSignSet = new Set<string>();

  for (const path of imagePaths) {
    if (!path) continue;
    if (path.startsWith("/")) {
      result.set(path, path);
      continue;
    }
    const cached = getCachedSignedUrl(path);
    if (cached) {
      result.set(path, cached);
    } else {
      toSignSet.add(path);
    }
  }

  const toSign = Array.from(toSignSet);
  if (toSign.length === 0) {
    return result;
  }

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrls(toSign, SIGNED_URL_TTL_SECONDS);

  if (!error && Array.isArray(data)) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) {
        result.set(entry.path, entry.signedUrl);
        setCachedSignedUrl(entry.path, entry.signedUrl);
      }
    }
  }

  // Fill any failed or missing paths with the safe local fallback
  for (const path of toSign) {
    if (!result.has(path)) {
      result.set(path, FALLBACK_GARMENT_IMAGE);
    }
  }

  return result;
}

export async function deleteStorageObjectIfOwned(
  supabase: SupabaseClient<Database>,
  userId: string,
  imagePath: string | null | undefined
): Promise<void> {
  if (!imagePath || imagePath.startsWith("/")) return;
  if (!imagePath.startsWith(`${userId}/`)) return;
  signedUrlCache.delete(imagePath);
  await supabase.storage.from(MEDIA_BUCKET).remove([imagePath]);
}

export async function purgeAllUserStorageObjects(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<void> {
  const folders = ["wardrobe", "outfit-check", "smart-buy"] as const;
  const pathsToDelete: string[] = [];

  for (const folder of folders) {
    const prefix = `${userId}/${folder}`;
    const { data: files } = await supabase.storage
      .from(MEDIA_BUCKET)
      .list(prefix, { limit: 1000 });
    if (files && files.length > 0) {
      for (const f of files) {
        if (f.name) pathsToDelete.push(`${prefix}/${f.name}`);
      }
    }
  }

  if (pathsToDelete.length > 0) {
    await supabase.storage.from(MEDIA_BUCKET).remove(pathsToDelete);
  }
}
