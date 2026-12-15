import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { hydrateOutfits } from "@/lib/api/mappers";
import { outfitUpdateSchema } from "@/lib/validations/stylist";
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
    .from("outfits")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return jsonError("Could not load outfit.", 500);
  if (!data) return jsonError("Outfit not found.", 404);

  const [hydrated] = await hydrateOutfits(supabase, [data]);
  return jsonOk(hydrated);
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

  const parsed = outfitUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid outfit update.",
      400
    );
  }

  const patch: Database["public"]["Tables"]["outfits"]["Update"] = {};
  if (parsed.data.name !== undefined) patch.name = parsed.data.name;
  if (parsed.data.isSaved !== undefined) patch.is_saved = parsed.data.isSaved;
  if (parsed.data.explanation !== undefined)
    patch.explanation = parsed.data.explanation;
  if (parsed.data.stylingTip !== undefined)
    patch.styling_tip = parsed.data.stylingTip;

  const { data, error } = await supabase
    .from("outfits")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) return jsonError("Could not update outfit.", 500);
  if (!data) return jsonError("Outfit not found.", 404);

  const [hydrated] = await hydrateOutfits(supabase, [data]);
  return jsonOk(hydrated);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;
  const { id } = await context.params;

  const { error } = await supabase
    .from("outfits")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return jsonError("Could not delete outfit.", 500);
  return jsonOk({ deleted: true });
}
