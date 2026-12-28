import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import {
  deleteStorageObjectIfOwned,
  resolveMediaUrl,
  resolveMediaUrlsBatch,
} from "@/lib/api/upload";
import { smartBuyDecisionSchema } from "@/lib/validations/smart-buy";
import type { SmartBuyReport } from "@/types/domain";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const { data, error } = await supabase
    .from("shopping_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return jsonError("Could not load Smart Buy wishlist.", 500);

  const rows = data ?? [];
  const urlMap = await resolveMediaUrlsBatch(
    supabase,
    rows.map((r) => r.image_path)
  );
  const items = rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    name: row.name,
    imagePath: row.image_path,
    imageUrl:
      urlMap.get(row.image_path) ?? "/images/wardrobe/ivory-linen-shirt.svg",
    price: row.price !== null ? Number(row.price) : null,
    currency: row.currency,
    report: row.report as unknown as SmartBuyReport,
    status: row.status,
    createdAt: row.created_at,
  }));

  return jsonOk(items);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = smartBuyDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid Smart Buy decision.", 400);
  }

  const { data, error } = await supabase
    .from("shopping_items")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) return jsonError("Could not update decision.", 500);
  if (!data) return jsonError("Shopping item not found.", 404);

  return jsonOk({
    id: data.id,
    userId: data.user_id,
    name: data.name,
    imagePath: data.image_path,
    imageUrl: await resolveMediaUrl(supabase, data.image_path),
    price: data.price !== null ? Number(data.price) : null,
    currency: data.currency,
    report: data.report as unknown as SmartBuyReport,
    status: data.status,
    createdAt: data.created_at,
  });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) return jsonError("Item id is required.", 400);

  const { data: existing } = await supabase
    .from("shopping_items")
    .select("id, image_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) return jsonError("Shopping item not found.", 404);

  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return jsonError("Could not delete item.", 500);
  await deleteStorageObjectIfOwned(supabase, user.id, existing.image_path);
  return jsonOk({ deleted: true });
}
