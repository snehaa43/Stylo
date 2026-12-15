import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  parsePagination,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapWardrobeRow } from "@/lib/api/mappers";
import { wardrobeItemCreateSchema } from "@/lib/validations/wardrobe";
import type { Json } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const { page, pageSize, from, to } = parsePagination(request, 12);
  const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
  const category = request.nextUrl.searchParams.get("category")?.trim() ?? "";
  const status = request.nextUrl.searchParams.get("status")?.trim() ?? "";
  const favoritesOnly =
    request.nextUrl.searchParams.get("favoritesOnly") === "true";

  let query = supabase
    .from("wardrobe_items")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }
  if (status && status !== "all") {
    query = query.eq("status", status);
  }
  if (favoritesOnly) {
    query = query.eq("is_favorite", true);
  }
  if (search) {
    const safeSearch = search.replace(/[%_,]/g, "");
    if (safeSearch) {
      query = query.or(
        `name.ilike.%${safeSearch}%,color.ilike.%${safeSearch}%,category.ilike.%${safeSearch}%,style.ilike.%${safeSearch}%`
      );
    }
  }

  const { data, count, error } = await query.range(from, to);

  if (error) {
    return jsonError("Could not load wardrobe items.", 500);
  }

  const mapped = await Promise.all(
    (data ?? []).map((row) => mapWardrobeRow(supabase, row))
  );
  const total = count ?? mapped.length;

  return jsonOk({
    items: mapped,
    page,
    pageSize,
    total,
    hasMore: from + mapped.length < total,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "upload");
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = wardrobeItemCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid wardrobe item data.",
      400
    );
  }

  // Enforce storage path ownership if pointing to Supabase Storage
  if (
    !parsed.data.imagePath.startsWith("/") &&
    !parsed.data.imagePath.startsWith(`${user.id}/`)
  ) {
    return jsonError("Invalid image path for this account.", 403);
  }

  const { data, error } = await supabase
    .from("wardrobe_items")
    .insert({
      user_id: user.id,
      name: parsed.data.name,
      category: parsed.data.category,
      subcategory: parsed.data.subcategory ?? null,
      color: parsed.data.color,
      pattern: parsed.data.pattern ?? null,
      style: parsed.data.style ?? null,
      fit: parsed.data.fit ?? null,
      occasions: parsed.data.occasions,
      image_path: parsed.data.imagePath,
      status: parsed.data.status,
      is_favorite: parsed.data.isFavorite,
      price: parsed.data.price ?? null,
      currency: parsed.data.currency,
      metadata: (parsed.data.metadata ?? {}) as Json,
    })
    .select("*")
    .single();

  if (error || !data) {
    return jsonError("Could not create wardrobe item.", 500);
  }

  const mapped = await mapWardrobeRow(supabase, data);
  return jsonOk(mapped, 201);
}
