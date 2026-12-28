import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { weatherQuerySchema } from "@/lib/validations/contextual";
import { getWeatherSnapshot } from "@/lib/weather/provider";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rateLimited = enforceUserRateLimit(auth.ctx.user.id, "weather");
  if (rateLimited) return rateLimited;

  const parsed = weatherQuerySchema.safeParse({
    location: request.nextUrl.searchParams.get("location") ?? undefined,
    lat: request.nextUrl.searchParams.get("lat") ?? undefined,
    lon: request.nextUrl.searchParams.get("lon") ?? undefined,
  });

  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid weather query parameters.",
      400
    );
  }

  const snapshot = await getWeatherSnapshot(parsed.data);
  return jsonOk(snapshot);
}
