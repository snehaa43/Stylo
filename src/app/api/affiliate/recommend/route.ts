import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  AMAZON_AFFILIATE_DISCLOSURE,
  filterOutOwnedSuggestions,
  matchAffiliateProducts,
} from "@/lib/affiliate/matcher";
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
import { detectMissingProductsWithGemini } from "@/lib/gemini/service";
import {
  affiliateRecommendRequestSchema,
  missingProductSuggestionSchema,
} from "@/lib/validations/affiliate";
import type { Database } from "@/types/database";
import type {
  AffiliateProduct,
  AffiliateRecommendResult,
  MissingProductSuggestion,
} from "@/types/domain";

type AffiliateProductRow =
  Database["public"]["Tables"]["affiliate_products"]["Row"];

function mapAffiliateProductRow(row: AffiliateProductRow): AffiliateProduct {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    color: row.color ?? "",
    style: row.style ?? "",
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    imageUrl: row.image_url,
    affiliateUrl: row.affiliate_url,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

function extractPersistedMissingProducts(
  outfitRows: Database["public"]["Tables"]["outfits"]["Row"][]
): MissingProductSuggestion[] {
  const collected: MissingProductSuggestion[] = [];
  const arraySchema = z.array(missingProductSuggestionSchema).max(5);

  for (const row of outfitRows) {
    if (
      !row.context_used ||
      typeof row.context_used !== "object" ||
      Array.isArray(row.context_used)
    ) {
      continue;
    }
    const raw = (row.context_used as Record<string, unknown>).missingProducts;
    if (!Array.isArray(raw) || raw.length === 0) continue;

    const parsed = arraySchema.safeParse(raw);
    if (parsed.success && parsed.data.length > 0) {
      collected.push(...parsed.data);
      break;
    }
  }
  return collected;
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "affiliate");
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = affiliateRecommendRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid affiliate recommendation request.",
      400
    );
  }

  const uniqueOutfitIds = Array.from(new Set(parsed.data.outfitIds));

  // Query outfits (strictly scoped to authenticated user), wardrobe, style profile,
  // and active affiliate catalogue in parallel to minimize latency.
  const [
    { data: outfitRows, error: outfitsErr },
    { data: wardrobeRows, error: wardrobeErr },
    { data: styleRow },
    { data: profileRow },
    { data: productRows, error: productsErr },
  ] = await Promise.all([
    supabase
      .from("outfits")
      .select("*")
      .eq("user_id", user.id)
      .in("id", uniqueOutfitIds),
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
    supabase
      .from("affiliate_products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  if (outfitsErr) {
    return jsonError("Could not verify generated outfits.", 500);
  }

  if (!outfitRows || outfitRows.length === 0) {
    return jsonError("No matching outfits found for your account.", 404);
  }

  // Handle catalogue query failure gracefully without breaking the outfit flow.
  if (productsErr) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        JSON.stringify({
          service: "stylo-affiliate",
          operation: "catalogue_query",
          status: "error",
          code: productsErr.code ?? "QUERY_FAILED",
        })
      );
    }
    const empty: AffiliateRecommendResult = {
      groups: [],
      products: [],
      missingProducts: [],
      disclosure: AMAZON_AFFILIATE_DISCLOSURE,
      usedFallback: true,
    };
    return jsonOk(empty);
  }

  const activeCatalogue = (productRows ?? []).map(mapAffiliateProductRow);
  if (activeCatalogue.length === 0) {
    // Catalogue is empty — skip any extra AI call and return cleanly.
    const empty: AffiliateRecommendResult = {
      groups: [],
      products: [],
      missingProducts: [],
      disclosure: AMAZON_AFFILIATE_DISCLOSURE,
      usedFallback: false,
    };
    return jsonOk(empty);
  }

  const [hydratedOutfits, wardrobe] = await Promise.all([
    hydrateOutfits(supabase, outfitRows),
    wardrobeErr
      ? Promise.resolve([])
      : mapWardrobeRows(supabase, wardrobeRows ?? []),
  ]);

  const styleProfile = mapStyleProfileRow(styleRow ?? null, user.id);
  const outfitItems = hydratedOutfits.flatMap((o) =>
    o.items.map((i) => i.item)
  );

  // Reuse Gemini-detected missingProducts saved during outfit generation so we
  // avoid issuing an unnecessary second Gemini API call.
  let missingProducts = extractPersistedMissingProducts(outfitRows);
  let usedFallback = false;

  if (missingProducts.length > 0) {
    missingProducts = filterOutOwnedSuggestions(
      missingProducts,
      wardrobe,
      outfitItems
    );
  } else {
    const detected = await detectMissingProductsWithGemini({
      outfits: hydratedOutfits,
      wardrobeItems: wardrobe,
      styleProfile,
      userGender: profileRow?.gender ?? null,
      occasion: parsed.data.occasion ?? hydratedOutfits[0]?.occasion ?? null,
      style: parsed.data.style ?? hydratedOutfits[0]?.style ?? null,
      userId: user.id,
    });
    missingProducts = detected.missingProducts;
    usedFallback = detected.usedFallback;
  }

  const { groups, products } = matchAffiliateProducts({
    suggestions: missingProducts,
    catalogue: activeCatalogue,
    context: {
      occasion: parsed.data.occasion ?? hydratedOutfits[0]?.occasion ?? null,
      style: parsed.data.style ?? hydratedOutfits[0]?.style ?? null,
      userGender: profileRow?.gender ?? null,
      outfitItems,
    },
  });

  const payload: AffiliateRecommendResult = {
    groups,
    products,
    missingProducts,
    disclosure: AMAZON_AFFILIATE_DISCLOSURE,
    usedFallback,
  };

  return jsonOk(payload);
}
