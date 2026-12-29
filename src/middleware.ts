import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match page routes only. Skip static assets, Next.js internals, Vercel
     * analytics endpoints, and /api/* (which verify auth directly via
     * requireApiUser() so we avoid paying two Supabase Auth round-trips per
     * API request).
     */
    "/((?!api/|_next/static|_next/image|_vercel/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|html)$).*)",
  ],
};
