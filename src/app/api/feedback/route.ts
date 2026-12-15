import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireApiUser } from "@/lib/api/helpers";
import { outfitFeedbackSchema } from "@/lib/validations/stylist";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = outfitFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid feedback payload.",
      400
    );
  }

  const { data: outfit } = await supabase
    .from("outfits")
    .select("id, style")
    .eq("id", parsed.data.outfitId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!outfit) {
    return jsonError("Outfit not found.", 404);
  }

  const { error } = await supabase.from("outfit_feedback").insert({
    user_id: user.id,
    outfit_id: outfit.id,
    feedback_type: parsed.data.feedbackType,
    comment: parsed.data.comment ?? null,
  });

  if (error) {
    return jsonError("Could not record feedback.", 500);
  }

  await supabase.from("style_preferences").insert({
    user_id: user.id,
    preference_type: "outfit_feedback",
    preference_value: outfit.style,
    sentiment:
      parsed.data.feedbackType === "dislike" ||
      parsed.data.feedbackType === "reject"
        ? "dislike"
        : "like",
    source: "stylist",
  });

  return jsonOk({ recorded: true }, 201);
}
