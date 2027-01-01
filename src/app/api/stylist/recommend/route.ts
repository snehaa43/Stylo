import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import {
  hydrateOutfits,
  mapStyleProfileRow,
  mapWardrobeRows,
} from "@/lib/api/mappers";
import { reasonOutfitsWithGemini } from "@/lib/gemini/service";
import {
  buildCandidateCombinations,
  filterEligibleWardrobeItems,
} from "@/lib/recommendations/engine";
import { recommendOutfitsSchema } from "@/lib/validations/stylist";
import { recordOutfitGenerationUsage } from "@/lib/usage/tracker";
import { getWeatherSnapshot } from "@/lib/weather/provider";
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

  const parsed = recommendOutfitsSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid recommendation request.",
      400
    );
  }

  const [{ data: wardrobeRows, error: wErr }, { data: styleRow }, { data: profileRow }] =
    await Promise.all([
      supabase.from("wardrobe_items").select("*").eq("user_id", user.id),
      supabase
        .from("style_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("gender")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

  if (wErr) {
    return jsonError("Could not read your wardrobe.", 500);
  }

  const wardrobe = await mapWardrobeRows(supabase, wardrobeRows ?? []);
  const styleProfile = mapStyleProfileRow(styleRow ?? null, user.id);

  // Deterministic ownership + availability + constraint filter (PRD §5.3)
  const eligible = filterEligibleWardrobeItems(wardrobe, user.id, styleProfile);

  if (eligible.length === 0) {
    return jsonOk({
      outfits: [],
      usedFallback: false,
      notice:
        "No available wardrobe items match right now. Add clothing items or mark laundry items as available.",
    });
  }

  let weatherLabel = parsed.data.weatherOverride ?? null;
  let weatherSource: string | null = weatherLabel ? "User override" : null;

  if (!weatherLabel && parsed.data.location) {
    const wx = await getWeatherSnapshot({ location: parsed.data.location });
    if (wx.available && wx.temperatureC !== null) {
      weatherLabel = `${wx.temperatureC}°C, ${wx.condition ?? "clear"} (${wx.location})`;
      weatherSource = wx.source ?? "Weather API";
    }
  }

  const context = {
    occasion: parsed.data.occasion,
    style: parsed.data.style,
    weather: weatherLabel,
    comfort: parsed.data.comfort ?? null,
    commute: parsed.data.commute ?? null,
    extraRequirements: parsed.data.extraRequirements ?? null,
  };

  const candidates = buildCandidateCombinations(
    eligible,
    context,
    styleProfile
  );

  if (candidates.length === 0) {
    return jsonOk({
      outfits: [],
      usedFallback: false,
      notice:
        "Add at least a top and bottom (or a dress/saree/lehenga) marked Available to build outfit combinations.",
    });
  }

  const {
    outfits: recommended,
    missingProducts,
    usedFallback,
  } = await reasonOutfitsWithGemini({
    candidates,
    eligibleItems: eligible,
    allWardrobeItems: wardrobe,
    context,
    styleProfile,
    userGender: profileRow?.gender ?? null,
    userId: user.id,
    limit: parsed.data.count,
  });

  // Persist generated outfits + outfit_items for saving, feedback, and refinement.
  // Also persist Gemini's missingProducts inside context_used so /api/affiliate/recommend
  // can match them directly without issuing a duplicate Gemini API call.
  const insertedOutfitRows = [];
  for (const [index, rec] of recommended.entries()) {
    const { data: outfitRow } = await supabase
      .from("outfits")
      .insert({
        user_id: user.id,
        name: rec.name,
        occasion: rec.occasion,
        style: rec.style,
        explanation: rec.explanation,
        styling_tip: rec.stylingTip || null,
        context_used: {
          ...context,
          weatherSource,
          ...(index === 0 && missingProducts.length > 0
            ? { missingProducts }
            : {}),
        } as unknown as Json,
        is_saved: false,
      })
      .select("*")
      .single();

    if (outfitRow) {
      await supabase.from("outfit_items").insert(
        rec.itemIds.map((wardrobeItemId, position) => ({
          outfit_id: outfitRow.id,
          wardrobe_item_id: wardrobeItemId,
          position,
        }))
      );
      insertedOutfitRows.push(outfitRow);
    }
  }

  const hydrated = await hydrateOutfits(supabase, insertedOutfitRows);
  const usage = await recordOutfitGenerationUsage({
    userId: user.id,
    outfitCount: hydrated.length,
    usedFallback,
    occasion: parsed.data.occasion,
  });

  return jsonOk({
    outfits: hydrated,
    missingProducts,
    usedFallback,
    usage,
    notice: usedFallback
      ? "Generated with Stylo's deterministic rules while AI reasoning is unavailable."
      : undefined,
  });
}
