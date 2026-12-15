import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapWardrobeRow } from "@/lib/api/mappers";
import {
  resolveMediaUrl,
  uploadUserImage,
  validateUploadedImageServer,
} from "@/lib/api/upload";
import { enrichSmartBuyReportWithGemini } from "@/lib/gemini/service";
import { smartBuyAnalyzeSchema } from "@/lib/validations/smart-buy";
import type { Json } from "@/types/database";
import type { SmartBuyReport } from "@/types/domain";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const uploadLimit = enforceUserRateLimit(user.id, "upload");
  if (uploadLimit) return uploadLimit;
  const aiLimit = enforceUserRateLimit(user.id, "ai");
  if (aiLimit) return aiLimit;

  const contentType = request.headers.get("content-type") ?? "";
  let rawPayload: Record<string, unknown> = {};
  let imagePath = "/images/wardrobe/product-tote.svg";
  let imageForGemini: { mimeType: string; base64Data: string } | undefined;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const rawPrice = formData.get("price");
    rawPayload = {
      productName: String(formData.get("productName") ?? ""),
      categoryHint: formData.get("categoryHint")
        ? String(formData.get("categoryHint"))
        : undefined,
      colorHint: formData.get("colorHint")
        ? String(formData.get("colorHint"))
        : undefined,
      price:
        typeof rawPrice === "string" && rawPrice.trim() !== ""
          ? Number(rawPrice)
          : null,
      currency: String(formData.get("currency") ?? "INR"),
      notes: formData.get("notes") ? String(formData.get("notes")) : undefined,
    };

    const file = formData.get("file");
    if (file instanceof File && file.size > 0) {
      const validated = await validateUploadedImageServer(file);
      if (!validated.valid || !validated.buffer || !validated.extension || !validated.mimeType) {
        return jsonError(validated.error ?? "Invalid product image.", 400);
      }
      try {
        const stored = await uploadUserImage(supabase, user.id, "smart-buy", {
          buffer: validated.buffer,
          extension: validated.extension,
          mimeType: validated.mimeType,
        });
        imagePath = stored.storagePath;
      } catch {
        // Fallback to placeholder path if storage not provisioned yet
      }
      imageForGemini = {
        mimeType: validated.mimeType,
        base64Data: validated.buffer.toString("base64"),
      };
    }
  } else {
    try {
      rawPayload = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonError("Invalid JSON request body.", 400);
    }
  }

  const parsed = smartBuyAnalyzeSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid Smart Buy request.",
      400
    );
  }

  // Deterministic wardrobe comparison & budget math in application code (PRD §10.1, B3)
  const [{ data: wardrobeRows }, { data: profileRow }] = await Promise.all([
    supabase.from("wardrobe_items").select("*").eq("user_id", user.id),
    supabase
      .from("profiles")
      .select("budget")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const wardrobe = await Promise.all(
    (wardrobeRows ?? []).map((r) => mapWardrobeRow(supabase, r))
  );
  const category = parsed.data.categoryHint ?? "tops";
  const color = parsed.data.colorHint?.trim().toLowerCase() || "neutral";
  const userBudget =
    profileRow?.budget !== null && profileRow?.budget !== undefined
      ? Number(profileRow.budget)
      : null;
  const price = parsed.data.price ?? null;

  const possibleDuplicates = wardrobe
    .filter(
      (w) =>
        w.category === category &&
        (w.color.toLowerCase() === color ||
          w.name
            .toLowerCase()
            .includes(parsed.data.productName.toLowerCase().split(" ")[0] ?? ""))
    )
    .slice(0, 3)
    .map((w) => ({
      itemId: w.id,
      itemName: w.name,
      reason: `Same category (${w.category}) and similar ${w.color} tone.`,
      imageUrl: w.imageUrl,
    }));

  const complementary = wardrobe.filter(
    (w) => w.status === "available" && w.category !== category
  );
  const unlocked = Math.min(complementary.length, 6);
  const withinBudget =
    userBudget !== null && price !== null ? price <= userBudget : null;

  const budgetSummary =
    price === null
      ? "No price entered — budget impact not calculated (Stylo never invents prices)."
      : userBudget === null
        ? `User-entered price is ${parsed.data.currency} ${price.toLocaleString()}. Add an optional budget on Profile to compare.`
        : withinBudget
          ? `At ${parsed.data.currency} ${price.toLocaleString()}, this fits within your ${parsed.data.currency} ${userBudget.toLocaleString()} budget (${Math.round((price / userBudget) * 100)}%).`
          : `At ${parsed.data.currency} ${price.toLocaleString()}, this exceeds your stated ${parsed.data.currency} ${userBudget.toLocaleString()} budget.`;

  const baseReport: SmartBuyReport = {
    productName: parsed.data.productName,
    detectedAttributes: {
      category,
      color,
      pattern: "solid",
      style: "minimal",
    },
    possibleDuplicates,
    estimatedCombinationsUnlocked: unlocked,
    combinationExamples: complementary
      .slice(0, 3)
      .map((c) => `${parsed.data.productName} + ${c.name}`),
    budgetAssessment: {
      userBudget,
      itemPrice: price,
      currency: parsed.data.currency,
      withinBudget,
      summary: budgetSummary,
    },
    reasoning:
      possibleDuplicates.length > 0
        ? `You already own ${possibleDuplicates.length} similar piece(s) in this category; consider whether existing clothes cover this role.`
        : `No direct duplicate found in your wardrobe, and this item pairs with an estimated ${unlocked} existing pieces.`,
    disclaimer:
      "Price and product details come strictly from your input. Compatibility estimates are guidance rather than a guaranteed outcome.",
  };

  const enrichedReport = await enrichSmartBuyReportWithGemini({
    baseReport,
    image: imageForGemini,
  });

  const { data: created, error } = await supabase
    .from("shopping_items")
    .insert({
      user_id: user.id,
      name: parsed.data.productName,
      image_path: imagePath,
      price,
      currency: parsed.data.currency,
      report: enrichedReport as unknown as Json,
      status: "undecided",
    })
    .select("*")
    .single();

  if (error || !created) {
    return jsonError("Could not save Smart Buy report.", 500);
  }

  return jsonOk(
    {
      id: created.id,
      userId: created.user_id,
      name: created.name,
      imagePath: created.image_path,
      imageUrl: await resolveMediaUrl(supabase, created.image_path),
      price: created.price !== null ? Number(created.price) : null,
      currency: created.currency,
      report: enrichedReport,
      status: created.status,
      createdAt: created.created_at,
    },
    201
  );
}
