import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { uploadUserImage, validateUploadedImageServer } from "@/lib/api/upload";
import { evaluateOutfitCheckWithGemini } from "@/lib/gemini/service";
import { outfitCheckSchema } from "@/lib/validations/contextual";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const uploadLimit = enforceUserRateLimit(user.id, "upload");
  if (uploadLimit) return uploadLimit;
  const aiLimit = enforceUserRateLimit(user.id, "ai");
  if (aiLimit) return aiLimit;

  const contentType = request.headers.get("content-type") ?? "";
  let occasion = "";
  let contextNotes = "";
  let imagePayload: { mimeType: string; base64Data: string } | undefined;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    occasion = String(formData.get("occasion") ?? "");
    contextNotes = String(formData.get("contextNotes") ?? "");
    const file = formData.get("file");

    if (file instanceof File && file.size > 0) {
      const validated = await validateUploadedImageServer(file);
      if (!validated.valid || !validated.buffer || !validated.extension || !validated.mimeType) {
        return jsonError(validated.error ?? "Invalid image file.", 400);
      }

      // Store privately under {user_id}/outfit-check/...
      try {
        await uploadUserImage(supabase, user.id, "outfit-check", {
          buffer: validated.buffer,
          extension: validated.extension,
          mimeType: validated.mimeType,
        });
      } catch {
        // Non-fatal for analysis if storage bucket isn't provisioned yet
      }

      imagePayload = {
        mimeType: validated.mimeType,
        base64Data: validated.buffer.toString("base64"),
      };
    }
  } else {
    try {
      const json = (await request.json()) as {
        occasion?: string;
        contextNotes?: string;
      };
      occasion = json.occasion ?? "";
      contextNotes = json.contextNotes ?? "";
    } catch {
      return jsonError("Invalid request body.", 400);
    }
  }

  const parsed = outfitCheckSchema.safeParse({ occasion, contextNotes });
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid Outfit Reality Check request.",
      400
    );
  }

  const result = await evaluateOutfitCheckWithGemini({
    occasion: parsed.data.occasion,
    contextNotes: parsed.data.contextNotes,
    image: imagePayload,
    userId: user.id,
  });

  return jsonOk(result);
}
