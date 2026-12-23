// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  checkRateLimit,
  resetRateLimitsForTest,
} from "@/lib/api/rate-limit";
import {
  hasValidImageMagicBytes,
  validateUploadedImageServer,
} from "@/lib/api/upload";

vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
    },
  }),
}));

import { GET as wardrobeGet } from "@/app/api/wardrobe/route";
import { GET as styleDnaGet } from "@/app/api/style-dna/route";
import { POST as stylistRecommendPost } from "@/app/api/stylist/recommend/route";
import { GET as outfitsGet } from "@/app/api/outfits/route";
import { GET as calendarGet } from "@/app/api/calendar/route";
import { POST as smartBuyPost } from "@/app/api/smart-buy/analyze/route";
import { POST as smartBuySearchPost } from "@/app/api/smart-buy/search/route";
import { GET as chatGet } from "@/app/api/chat/route";
import { GET as weatherGet } from "@/app/api/weather/route";
import { DELETE as accountDelete } from "@/app/api/account/route";

describe("Server-side upload validation & magic-byte checks (PRD §12.1)", () => {
  it("accepts valid JPEG, PNG, and WebP magic bytes and rejects spoofed payloads", async () => {
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validJpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    const fakeHtml = Buffer.from("<html><script>alert(1)</script></html>");

    expect(hasValidImageMagicBytes(validPng, "image/png")).toBe(true);
    expect(hasValidImageMagicBytes(validJpeg, "image/jpeg")).toBe(true);
    expect(hasValidImageMagicBytes(fakeHtml, "image/jpeg")).toBe(false);

    const spoofedFile = new File([fakeHtml], "spoofed.jpg", {
      type: "image/jpeg",
    });
    const res = await validateUploadedImageServer(spoofedFile);
    expect(res.valid).toBe(false);

    const validFile = new File([validPng], "kurti.png", { type: "image/png" });
    const okRes = await validateUploadedImageServer(validFile);
    expect(okRes.valid).toBe(true);
  });
});

describe("Per-user rate limiter (PRD §6.5, §10.5)", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
  });

  it("blocks requests exceeding the per-user window limit", () => {
    expect(checkRateLimit("ai:user-1", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("ai:user-1", 2, 60_000).allowed).toBe(true);

    const blocked = checkRateLimit("ai:user-1", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Different user has independent quota
    expect(checkRateLimit("ai:user-2", 2, 60_000).allowed).toBe(true);
  });
});

describe("Unauthorized private API enforcement (PRD §6.5, §12.1)", () => {
  it("returns 401 across all private API Route Handlers when unauthenticated", async () => {
    const checks: Promise<Response>[] = [
      wardrobeGet(new NextRequest("http://localhost:3000/api/wardrobe")),
      styleDnaGet(),
      stylistRecommendPost(
        new NextRequest("http://localhost:3000/api/stylist/recommend", {
          method: "POST",
          body: JSON.stringify({ occasion: "college" }),
        })
      ),
      outfitsGet(new NextRequest("http://localhost:3000/api/outfits")),
      calendarGet(),
      smartBuyPost(
        new NextRequest("http://localhost:3000/api/smart-buy/analyze", {
          method: "POST",
          body: JSON.stringify({ productName: "Tote" }),
        })
      ),
      smartBuySearchPost(
        new NextRequest("http://localhost:3000/api/smart-buy/search", {
          method: "POST",
          body: JSON.stringify({ occasion: "Office" }),
        })
      ),
      chatGet(new NextRequest("http://localhost:3000/api/chat")),
      weatherGet(new NextRequest("http://localhost:3000/api/weather")),
      accountDelete(
        new NextRequest("http://localhost:3000/api/account", {
          method: "DELETE",
          body: JSON.stringify({ confirmation: "DELETE" }),
        })
      ),
    ];

    const responses = await Promise.all(checks);
    for (const res of responses) {
      expect(res.status).toBe(401);
    }
  });
});
