import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import {
  getAdminUsageDashboardData,
  type UsageRange,
} from "@/lib/usage/tracker";

const ALLOWED_RANGES = new Set<UsageRange>(["24h", "7d", "30d", "all"]);

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Admin authentication required." },
      { status: 401 }
    );
  }

  const rawRange = (request.nextUrl.searchParams.get("range") ??
    "7d") as UsageRange;
  const range: UsageRange = ALLOWED_RANGES.has(rawRange) ? rawRange : "7d";

  const report = await getAdminUsageDashboardData(range);
  return NextResponse.json({ ok: true, data: report });
}
