import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { affiliateClickSchema } from "@/lib/validations/affiliate";

/**
 * Records privacy-preserving affiliate click telemetry (no personal user data,
 * no email/IP/user_id stored). RLS ensures clicks can only reference active
 * products in `public.affiliate_products`.
 */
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

  const parsed = affiliateClickSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid click payload.",
      400
    );
  }

  const { error } = await supabase.from("affiliate_clicks").insert({
    product_id: parsed.data.productId,
    matched_category: parsed.data.matchedCategory ?? null,
    occasion: parsed.data.occasion ?? null,
  });

  if (error) {
    // Non-blocking telemetry: never disrupt the user's outbound navigation.
    return jsonOk({ recorded: false });
  }

  return jsonOk({ recorded: true });
}
