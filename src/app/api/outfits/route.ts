import type { NextRequest } from "next/server";
import {
  jsonError,
  jsonOk,
  parsePagination,
  requireApiUser,
} from "@/lib/api/helpers";
import { hydrateOutfits } from "@/lib/api/mappers";
import { saveOutfitSchema } from "@/lib/validations/stylist";
import type { Json } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const { page, pageSize, from, to } = parsePagination(request, 12);
  const savedOnly = request.nextUrl.searchParams.get("saved") !== "false";

  let query = supabase
    .from("outfits")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (savedOnly) {
    query = query.eq("is_saved", true);
  }

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return jsonError("Could not load outfits.", 500);
  }

  const hydrated = await hydrateOutfits(supabase, data ?? []);
  const total = count ?? hydrated.length;

  return jsonOk({
    items: hydrated,
    page,
    pageSize,
    total,
    hasMore: from + hydrated.length < total,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = saveOutfitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid outfit payload.",
      400
    );
  }

  // Verify every referenced wardrobe item belongs to the authenticated user
  const uniqueIds = Array.from(new Set(parsed.data.itemIds));
  const { data: ownedRows } = await supabase
    .from("wardrobe_items")
    .select("id")
    .eq("user_id", user.id)
    .in("id", uniqueIds);

  if (!ownedRows || ownedRows.length !== uniqueIds.length) {
    return jsonError(
      "One or more wardrobe items do not belong to your account.",
      403
    );
  }

  const { data: created, error } = await supabase
    .from("outfits")
    .insert({
      user_id: user.id,
      name: parsed.data.name,
      occasion: parsed.data.occasion,
      style: parsed.data.style,
      explanation: parsed.data.explanation,
      styling_tip: parsed.data.stylingTip ?? null,
      context_used: (parsed.data.contextUsed ?? {
        occasion: parsed.data.occasion,
        style: parsed.data.style,
      }) as Json,
      is_saved: parsed.data.isSaved,
    })
    .select("*")
    .single();

  if (error || !created) {
    return jsonError("Could not save outfit.", 500);
  }

  await supabase.from("outfit_items").insert(
    uniqueIds.map((wardrobeItemId, position) => ({
      outfit_id: created.id,
      wardrobe_item_id: wardrobeItemId,
      position,
    }))
  );

  const [hydrated] = await hydrateOutfits(supabase, [created]);
  return jsonOk(hydrated, 201);
}
