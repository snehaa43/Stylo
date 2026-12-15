import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { mapStyleProfileRow, mapWardrobeRow } from "@/lib/api/mappers";
import { generateChatReplyWithGemini } from "@/lib/gemini/service";
import { chatSendSchema } from "@/lib/validations/chat";
import type { Json } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const sessionId = request.nextUrl.searchParams.get("sessionId")?.trim();

  if (sessionId) {
    // Verify session ownership before returning messages
    const { data: session } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!session) return jsonError("Chat session not found.", 404);

    const { data: rows, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) return jsonError("Could not load messages.", 500);

    return jsonOk(
      (rows ?? []).map((r) => {
        const meta =
          r.metadata && typeof r.metadata === "object" && !Array.isArray(r.metadata)
            ? (r.metadata as Record<string, unknown>)
            : {};
        return {
          id: r.id,
          sessionId: r.session_id,
          role: r.role,
          content: r.content,
          suggestionKind:
            typeof meta.suggestionKind === "string"
              ? meta.suggestionKind
              : undefined,
          createdAt: r.created_at,
        };
      })
    );
  }

  const { data: sessions, error } = await supabase
    .from("chat_sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return jsonError("Could not load chat sessions.", 500);

  return jsonOk(
    (sessions ?? []).map((s) => ({
      id: s.id,
      userId: s.user_id,
      title: s.title,
      createdAt: s.created_at,
    }))
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "ai");
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = chatSendSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid chat message.",
      400
    );
  }

  let sessionRow:
    | { id: string; user_id: string; title: string; created_at: string }
    | null = null;

  if (parsed.data.sessionId) {
    const { data } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("id", parsed.data.sessionId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!data) return jsonError("Chat session not found.", 404);
    sessionRow = data;
  } else {
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({
        user_id: user.id,
        title: parsed.data.title || parsed.data.message.slice(0, 60),
      })
      .select("*")
      .single();
    if (error || !data) return jsonError("Could not create chat session.", 500);
    sessionRow = data;
  }

  const { data: userMsgRow, error: msgErr } = await supabase
    .from("chat_messages")
    .insert({
      session_id: sessionRow.id,
      role: "user",
      content: parsed.data.message,
      metadata: {} as Json,
    })
    .select("*")
    .single();

  if (msgErr || !userMsgRow) {
    return jsonError("Could not store chat message.", 500);
  }

  const [
    { data: wardrobeRows },
    { data: styleRow },
    { data: priorMessages },
  ] = await Promise.all([
    supabase
      .from("wardrobe_items")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "available"),
    supabase
      .from("style_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("chat_messages")
      .select("role, content")
      .eq("session_id", sessionRow.id)
      .order("created_at", { ascending: true })
      .limit(12),
  ]);

  const availableItems = await Promise.all(
    (wardrobeRows ?? []).map((r) => mapWardrobeRow(supabase, r))
  );
  const styleProfile = mapStyleProfileRow(styleRow ?? null, user.id);

  const aiReply = await generateChatReplyWithGemini({
    message: parsed.data.message,
    history: priorMessages ?? [],
    availableItems,
    styleProfile,
  });

  const { data: assistantMsgRow, error: aErr } = await supabase
    .from("chat_messages")
    .insert({
      session_id: sessionRow.id,
      role: "assistant",
      content: aiReply.reply,
      metadata: {
        suggestionKind: aiReply.suggestionKind,
        referencedItemIds: aiReply.referencedItems.map((i) => i.id),
      } as Json,
    })
    .select("*")
    .single();

  if (aErr || !assistantMsgRow) {
    return jsonError("Could not store assistant response.", 500);
  }

  return jsonOk(
    {
      session: {
        id: sessionRow.id,
        userId: sessionRow.user_id,
        title: sessionRow.title,
        createdAt: sessionRow.created_at,
      },
      userMessage: {
        id: userMsgRow.id,
        sessionId: userMsgRow.session_id,
        role: "user",
        content: userMsgRow.content,
        createdAt: userMsgRow.created_at,
      },
      assistantMessage: {
        id: assistantMsgRow.id,
        sessionId: assistantMsgRow.session_id,
        role: "assistant",
        content: assistantMsgRow.content,
        referencedItems: aiReply.referencedItems,
        suggestionKind: aiReply.suggestionKind,
        createdAt: assistantMsgRow.created_at,
      },
    },
    201
  );
}
