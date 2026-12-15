import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { hydrateOutfits } from "@/lib/api/mappers";
import { refineOutfitSchema } from "@/lib/validations/stylist";
import type { Json } from "@/types/database";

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

  const parsed = refineOutfitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid refinement request.",
      400
    );
  }

  const { data: outfitRow } = await supabase
    .from("outfits")
    .select("*")
    .eq("id", parsed.data.outfitId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!outfitRow) {
    return jsonError("Outfit not found.", 404);
  }

  if (parsed.data.replaceItemId) {
    const [{ data: existingJoins }, { data: availableItems }] =
      await Promise.all([
        supabase
          .from("outfit_items")
          .select("*")
          .eq("outfit_id", outfitRow.id)
          .order("position", { ascending: true }),
        supabase
          .from("wardrobe_items")
          .select("id, category")
          .eq("user_id", user.id)
          .eq("status", "available"),
      ]);

    const targetJoin = (existingJoins ?? []).find(
      (j) => j.wardrobe_item_id === parsed.data.replaceItemId
    );
    if (targetJoin) {
      const usedIds = new Set(
        (existingJoins ?? []).map((j) => j.wardrobe_item_id)
      );
      const targetItem = (availableItems ?? []).find(
        (i) => i.id === parsed.data.replaceItemId
      );

      const replacement =
        (availableItems ?? []).find(
          (i) => !usedIds.has(i.id) && i.category === targetItem?.category
        ) ?? (availableItems ?? []).find((i) => !usedIds.has(i.id));

      if (replacement) {
        await supabase
          .from("outfit_items")
          .update({ wardrobe_item_id: replacement.id })
          .eq("id", targetJoin.id);
      }
    }
  }

  const existingCtx =
    outfitRow.context_used &&
    typeof outfitRow.context_used === "object" &&
    !Array.isArray(outfitRow.context_used)
      ? (outfitRow.context_used as Record<string, unknown>)
      : {};

  const { data: updatedRow, error } = await supabase
    .from("outfits")
    .update({
      explanation: `${outfitRow.explanation} Refined for: "${parsed.data.instruction}".`,
      context_used: {
        ...existingCtx,
        extraNotes: parsed.data.instruction,
      } as Json,
    })
    .eq("id", outfitRow.id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !updatedRow) {
    return jsonError("Could not refine outfit.", 500);
  }

  const [hydrated] = await hydrateOutfits(supabase, [updatedRow]);
  return jsonOk(hydrated);
}
