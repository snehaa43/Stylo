import { beforeEach, describe, expect, it } from "vitest";
import { deleteAccountSchema } from "@/lib/validations/account";
import {
  calendarPlanCreateSchema,
  historyLogSchema,
} from "@/lib/validations/calendar";
import { chatSendSchema } from "@/lib/validations/chat";
import {
  outfitCheckSchema,
  outfitRescueSchema,
} from "@/lib/validations/contextual";
import { smartBuyAnalyzeSchema } from "@/lib/validations/smart-buy";
import { styleDnaSchema } from "@/lib/validations/style-dna";
import {
  geminiOutfitResponseSchema,
  recommendOutfitsSchema,
} from "@/lib/validations/stylist";
import {
  MAX_IMAGE_FILE_SIZE_BYTES,
  validateImageFileClient,
  wardrobeItemCreateSchema,
} from "@/lib/validations/wardrobe";
import { resetMockStore } from "@/lib/mocks/store";
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";

describe("Stage A domain validation schemas", () => {
  it("validates image upload MIME type, extension, and size", () => {
    expect(
      validateImageFileClient({
        name: "kurti.jpg",
        type: "image/jpeg",
        size: 120_000,
      }).valid
    ).toBe(true);

    expect(
      validateImageFileClient({
        name: "script.svg",
        type: "image/svg+xml",
        size: 2048,
      }).valid
    ).toBe(false);

    expect(
      validateImageFileClient({
        name: "huge.png",
        type: "image/png",
        size: MAX_IMAGE_FILE_SIZE_BYTES + 1,
      }).valid
    ).toBe(false);
  });

  it("validates wardrobe, Style DNA, stylist, rescue, check, smart-buy, calendar, chat, and account schemas", () => {
    expect(
      wardrobeItemCreateSchema.safeParse({
        name: "Black Cotton Kurti",
        category: "kurti",
        color: "black",
        imagePath: "/images/wardrobe/black-kurti.svg",
        occasions: ["college", "traditional_day"],
      }).success
    ).toBe(true);

    expect(
      styleDnaSchema.safeParse({
        preferredStyles: ["minimal", "indo_western"],
        preferredColors: ["ivory", "black"],
        preferredFits: ["relaxed"],
        dislikedStyles: [],
        comfortPreferences: ["breathable_fabrics"],
      }).success
    ).toBe(true);

    expect(
      recommendOutfitsSchema.safeParse({
        occasion: "college",
        style: "minimal",
        count: 3,
      }).success
    ).toBe(true);

    expect(
      geminiOutfitResponseSchema.safeParse({
        outfits: [
          {
            name: "Minimal College Look",
            itemIds: ["wardrobe-item-1", "wardrobe-item-3"],
            occasion: "college",
            style: "minimal",
            explanation: "Balanced neutrals for campus.",
            stylingTip: "Roll sleeves casually.",
          },
        ],
      }).success
    ).toBe(true);

    expect(
      outfitRescueSchema.safeParse({
        question: "How should I style my black kurti for college?",
      }).success
    ).toBe(true);

    expect(
      outfitCheckSchema.safeParse({ occasion: "office" }).success
    ).toBe(true);

    expect(
      smartBuyAnalyzeSchema.safeParse({
        productName: "Structured Tan Tote",
        price: 1850,
      }).success
    ).toBe(true);

    expect(
      calendarPlanCreateSchema.safeParse({
        outfitId: "outfit-1",
        scheduledDate: "2026-12-20",
        eventName: "Team Presentation",
      }).success
    ).toBe(true);

    expect(
      historyLogSchema.safeParse({ outfitId: "outfit-1" }).success
    ).toBe(true);

    expect(
      chatSendSchema.safeParse({ message: "What works for festive day?" }).success
    ).toBe(true);

    expect(
      deleteAccountSchema.safeParse({ confirmation: "DELETE" }).success
    ).toBe(true);
    expect(
      deleteAccountSchema.safeParse({ confirmation: "delete" }).success
    ).toBe(false);
  });
});

describe("Stage A swappable mock services end-to-end flow", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_USE_MOCKS = "true";
    resetMockStore();
  });

  it("excludes in-laundry items from outfit recommendations and records wear only when confirmed", async () => {
    const wardrobe = getWardrobeService();
    const stylist = getStylistService();
    const analytics = getAnalyticsService();

    const rec = await stylist.recommend({
      occasion: "college",
      style: "minimal",
      count: 3,
    });

    expect(rec.outfits.length).toBeGreaterThan(0);
    // wardrobe-item-6 is seeded as in_laundry — must never appear
    for (const outfit of rec.outfits) {
      expect(
        outfit.items.some((i) => i.wardrobeItemId === "wardrobe-item-6")
      ).toBe(false);
    }

    const beforeHistory = await analytics.listHistory();
    const plan = await analytics.createCalendarPlan({
      outfitId: rec.outfits[0]!.id,
      scheduledDate: "2026-12-22",
      eventName: "Campus Talk",
      status: "planned",
    });

    // Scheduling a plan must NOT auto-create wear history
    const afterPlanHistory = await analytics.listHistory();
    expect(afterPlanHistory.total).toBe(beforeHistory.total);

    // Explicitly confirming worn MUST log wear history
    await analytics.updateCalendarPlan({ id: plan.id, status: "worn" });
    const afterWornHistory = await analytics.listHistory();
    expect(afterWornHistory.total).toBe(beforeHistory.total + 1);

    // Verify new item creation reflects in list
    const added = await wardrobe.createItem({
      name: "Sage Linen Kurta",
      category: "kurta",
      color: "sage",
      imagePath: "/images/wardrobe/festive-kurta.svg",
      occasions: ["festive"],
      status: "available",
      isFavorite: false,
      currency: "INR",
    });
    const fetched = await wardrobe.getItem(added.id);
    expect(fetched?.name).toBe("Sage Linen Kurta");
  });
});
