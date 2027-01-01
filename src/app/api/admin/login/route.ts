import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkAdminLoginRateLimit,
  clearFailedAdminLogins,
  recordFailedAdminLogin,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/auth/admin-session";

const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "Enter your admin username.").max(120),
  password: z.string().min(1, "Enter your admin password.").max(256),
});

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkAdminLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many failed login attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Enter valid credentials.",
      },
      { status: 400 }
    );
  }

  const check = verifyAdminCredentials(
    parsed.data.username,
    parsed.data.password
  );

  if (!check.configured) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Admin credentials are not configured on the server. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET.",
      },
      { status: 503 }
    );
  }

  if (!check.valid) {
    recordFailedAdminLogin(ip);
    return NextResponse.json(
      { ok: false, error: "Invalid admin credentials." },
      { status: 401 }
    );
  }

  clearFailedAdminLogins(ip);
  await setAdminSessionCookie(parsed.data.username.trim());
  return NextResponse.json({ ok: true });
}
