import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapWardrobeRow } from "@/lib/api/mappers";
import { runOutfitRescueWithGemini } from "@/lib/gemini/service";
import { outfitRescueSchema } from "@/lib/validations/contextual";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "ai");
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = outfitRescueSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid Outfit Rescue request.",
      400
    );
  }

  const { data: rows } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "available");

  const available = await Promise.all(
    (rows ?? []).map((r) => mapWardrobeRow(supabase, r))
  );
  const anchorItem = parsed.data.selectedItemId
    ? available.find((w) => w.id === parsed.data.selectedItemId) ?? null
    : null;

  const result = await runOutfitRescueWithGemini({
    question: parsed.data.question,
    occasion: parsed.data.occasion,
    anchorItem,
    availableItems: available,
    followUpContext: parsed.data.followUpContext,
  });

  return jsonOk(result);
}
