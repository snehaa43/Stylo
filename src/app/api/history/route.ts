import type { NextRequest } from "next/server";
import {
  jsonError,
  jsonOk,
  parsePagination,
  requireApiUser,
} from "@/lib/api/helpers";
import { hydrateOutfits } from "@/lib/api/mappers";
import { historyLogSchema } from "@/lib/validations/calendar";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const { page, pageSize, from, to } = parsePagination(request, 15);

  const { data: rows, count, error } = await supabase
    .from("outfit_history")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("worn_at", { ascending: false })
    .range(from, to);

  if (error) return jsonError("Could not load outfit history.", 500);

  const outfitIds = Array.from(new Set((rows ?? []).map((r) => r.outfit_id)));
  const { data: outfitRows } =
    outfitIds.length > 0
      ? await supabase
          .from("outfits")
          .select("*")
          .eq("user_id", user.id)
          .in("id", outfitIds)
      : { data: [] };

  const hydrated = await hydrateOutfits(supabase, outfitRows ?? []);
  const byId = new Map(hydrated.map((o) => [o.id, o]));

  const items = (rows ?? []).map((row) => {
    const outfit = byId.get(row.outfit_id);
    return {
      id: row.id,
      userId: row.user_id,
      outfitId: row.outfit_id,
      outfitName: outfit?.name ?? "Saved Outfit",
      occasion: outfit?.occasion ?? "casual",
      items: outfit?.items.map((i) => i.item) ?? [],
      wornAt: row.worn_at,
      notes: row.notes,
    };
  });

  const total = count ?? items.length;
  return jsonOk({
    items,
    page,
    pageSize,
    total,
    hasMore: from + items.length < total,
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

  const parsed = historyLogSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid wear history entry.",
      400
    );
  }

  const { data: outfitRow } = await supabase
    .from("outfits")
    .select("*")
    .eq("id", parsed.data.outfitId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!outfitRow) return jsonError("Outfit not found.", 404);

  const { data: created, error } = await supabase
    .from("outfit_history")
    .insert({
      user_id: user.id,
      outfit_id: outfitRow.id,
      worn_at: parsed.data.wornAt ?? new Date().toISOString(),
      notes: parsed.data.notes ?? null,
    })
    .select("*")
    .single();

  if (error || !created) return jsonError("Could not log wear event.", 500);

  const [hydrated] = await hydrateOutfits(supabase, [outfitRow]);
  return jsonOk(
    {
      id: created.id,
      userId: created.user_id,
      outfitId: created.outfit_id,
      outfitName: hydrated?.name ?? outfitRow.name,
      occasion: hydrated?.occasion ?? outfitRow.occasion,
      items: hydrated?.items.map((i) => i.item) ?? [],
      wornAt: created.worn_at,
      notes: created.notes,
    },
    201
  );
}
