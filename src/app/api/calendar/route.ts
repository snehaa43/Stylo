import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { hydrateOutfits } from "@/lib/api/mappers";
import {
  calendarPlanCreateSchema,
  calendarPlanUpdateSchema,
} from "@/lib/validations/calendar";
import type { Database } from "@/types/database";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const { data: rows, error } = await supabase
    .from("outfit_calendar")
    .select("*")
    .eq("user_id", user.id)
    .order("scheduled_date", { ascending: true });

  if (error) return jsonError("Could not load outfit calendar.", 500);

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

  const entries = (rows ?? []).map((row) => {
    const outfit = byId.get(row.outfit_id);
    return {
      id: row.id,
      userId: row.user_id,
      outfitId: row.outfit_id,
      outfitName: outfit?.name ?? "Saved Outfit",
      items: outfit?.items.map((i) => i.item) ?? [],
      scheduledDate: row.scheduled_date,
      eventName: row.event_name,
      status: row.status,
    };
  });

  return jsonOk(entries);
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

  const parsed = calendarPlanCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid calendar plan.",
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
    return jsonError("Selected outfit not found.", 404);
  }

  const { data: created, error } = await supabase
    .from("outfit_calendar")
    .insert({
      user_id: user.id,
      outfit_id: outfitRow.id,
      scheduled_date: parsed.data.scheduledDate,
      event_name: parsed.data.eventName,
      status: parsed.data.status,
    })
    .select("*")
    .single();

  if (error || !created) {
    return jsonError("Could not schedule outfit.", 500);
  }

  const [hydrated] = await hydrateOutfits(supabase, [outfitRow]);
  return jsonOk(
    {
      id: created.id,
      userId: created.user_id,
      outfitId: created.outfit_id,
      outfitName: hydrated?.name ?? outfitRow.name,
      items: hydrated?.items.map((i) => i.item) ?? [],
      scheduledDate: created.scheduled_date,
      eventName: created.event_name,
      status: created.status,
    },
    201
  );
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

  const parsed = calendarPlanUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid calendar update.",
      400
    );
  }

  const { data: existing } = await supabase
    .from("outfit_calendar")
    .select("*")
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    return jsonError("Calendar plan not found.", 404);
  }

  const patch: Database["public"]["Tables"]["outfit_calendar"]["Update"] = {};
  if (parsed.data.scheduledDate) patch.scheduled_date = parsed.data.scheduledDate;
  if (parsed.data.eventName) patch.event_name = parsed.data.eventName;
  if (parsed.data.status) patch.status = parsed.data.status;

  const { data: updated, error } = await supabase
    .from("outfit_calendar")
    .update(patch)
    .eq("id", existing.id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !updated) {
    return jsonError("Could not update calendar plan.", 500);
  }

  // Record confirmed wear event ONLY when user explicitly changes status to 'worn'
  if (parsed.data.status === "worn" && existing.status !== "worn") {
    await supabase.from("outfit_history").insert({
      user_id: user.id,
      outfit_id: existing.outfit_id,
      worn_at: new Date().toISOString(),
      notes: `Confirmed worn for ${updated.event_name}.`,
    });
  }

  const { data: outfitRow } = await supabase
    .from("outfits")
    .select("*")
    .eq("id", updated.outfit_id)
    .eq("user_id", user.id)
    .maybeSingle();

  const [hydrated] = outfitRow
    ? await hydrateOutfits(supabase, [outfitRow])
    : [];

  return jsonOk({
    id: updated.id,
    userId: updated.user_id,
    outfitId: updated.outfit_id,
    outfitName: hydrated?.name ?? "Saved Outfit",
    items: hydrated?.items.map((i) => i.item) ?? [],
    scheduledDate: updated.scheduled_date,
    eventName: updated.event_name,
    status: updated.status,
  });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) return jsonError("Calendar plan id is required.", 400);

  const { error } = await supabase
    .from("outfit_calendar")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return jsonError("Could not delete calendar plan.", 500);
  return jsonOk({ deleted: true });
}
