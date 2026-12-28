import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { explainOutfitSchema } from "@/lib/validations/stylist";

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

  const parsed = explainOutfitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid outfitId.", 400);
  }

  const { data: outfit } = await supabase
    .from("outfits")
    .select("explanation, styling_tip")
    .eq("id", parsed.data.outfitId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!outfit) {
    return jsonError("Outfit not found.", 404);
  }

  return jsonOk({
    explanation: outfit.explanation,
    stylingTip:
      outfit.styling_tip ??
      "Balance silhouette proportions and choose comfortable footwear for your schedule.",
  });
}
