import { jsonOk, requireApiUser } from "@/lib/api/helpers";
import { getUserOutfitUsage } from "@/lib/usage/tracker";

/**
 * Returns the authenticated user's own server-side outfit generation counter.
 */
export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user } = auth.ctx;

  const usage = await getUserOutfitUsage(user.id);
  return jsonOk(usage);
}
