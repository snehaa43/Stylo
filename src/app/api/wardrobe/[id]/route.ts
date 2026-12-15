import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { mapWardrobeRow } from "@/lib/api/mappers";
import { deleteStorageObjectIfOwned } from "@/lib/api/upload";
import { wardrobeItemUpdateSchema } from "@/lib/validations/wardrobe";
import type { Database } from "@/types/database";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;
  const { id } = await context.params;

  const { data, error } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return jsonError("Could not fetch wardrobe item.", 500);
  if (!data) return jsonError("Wardrobe item not found.", 404);

  return jsonOk(await mapWardrobeRow(supabase, data));
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = wardrobeItemUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid wardrobe item update.",
      400
    );
  }

  const patch: Database["public"]["Tables"]["wardrobe_items"]["Update"] = {};
  if (parsed.data.name !== undefined) patch.name = parsed.data.name;
  if (parsed.data.category !== undefined) patch.category = parsed.data.category;
  if (parsed.data.subcategory !== undefined)
    patch.subcategory = parsed.data.subcategory;
  if (parsed.data.color !== undefined) patch.color = parsed.data.color;
  if (parsed.data.pattern !== undefined) patch.pattern = parsed.data.pattern;
  if (parsed.data.style !== undefined) patch.style = parsed.data.style;
  if (parsed.data.fit !== undefined) patch.fit = parsed.data.fit;
  if (parsed.data.occasions !== undefined)
    patch.occasions = parsed.data.occasions;
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.isFavorite !== undefined)
    patch.is_favorite = parsed.data.isFavorite;
  if (parsed.data.price !== undefined) patch.price = parsed.data.price;
  if (parsed.data.currency !== undefined) patch.currency = parsed.data.currency;

  const { data, error } = await supabase
    .from("wardrobe_items")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) return jsonError("Could not update wardrobe item.", 500);
  if (!data) return jsonError("Wardrobe item not found.", 404);

  return jsonOk(await mapWardrobeRow(supabase, data));
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;
  const { id } = await context.params;

  const { data: existing } = await supabase
    .from("wardrobe_items")
    .select("id, image_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    return jsonError("Wardrobe item not found.", 404);
  }

  const { error } = await supabase
    .from("wardrobe_items")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return jsonError("Could not delete wardrobe item.", 500);

  await deleteStorageObjectIfOwned(supabase, user.id, existing.image_path);
  return jsonOk({ deleted: true });
}
