import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { uploadUserImage, validateUploadedImageServer } from "@/lib/api/upload";
import { analyzeClothingImageWithGemini } from "@/lib/gemini/service";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const uploadLimit = enforceUserRateLimit(user.id, "upload");
  if (uploadLimit) return uploadLimit;
  const aiLimit = enforceUserRateLimit(user.id, "ai");
  if (aiLimit) return aiLimit;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Expected multipart/form-data with an image file.", 400);
  }

  const file = formData.get("file");
  const hintName =
    typeof formData.get("hintName") === "string"
      ? String(formData.get("hintName")).trim().slice(0, 100)
      : undefined;

  if (!(file instanceof File)) {
    return jsonError("Please upload a JPG, PNG, or WebP clothing image.", 400);
  }

  const validated = await validateUploadedImageServer(file);
  if (!validated.valid || !validated.buffer || !validated.extension || !validated.mimeType) {
    return jsonError(validated.error ?? "Invalid image file.", 400);
  }

  let storagePath = "";
  let signedUrl = "";
  try {
    const stored = await uploadUserImage(supabase, user.id, "wardrobe", {
      buffer: validated.buffer,
      extension: validated.extension,
      mimeType: validated.mimeType,
    });
    storagePath = stored.storagePath;
    signedUrl = stored.signedUrl;
  } catch {
    return jsonError(
      "Could not upload image to storage. Verify the stylo-media bucket and policies are configured.",
      500
    );
  }

  const analysis = await analyzeClothingImageWithGemini({
    mimeType: validated.mimeType,
    base64Data: validated.buffer.toString("base64"),
    hintName,
    userId: user.id,
  });

  return jsonOk({
    ...analysis,
    imagePath: storagePath,
    imageUrl: signedUrl,
  });
}
