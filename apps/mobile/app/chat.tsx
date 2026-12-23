import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  STYLO_COLORS,
  type ChatMessage,
  type ChatSession,
} from "@stylo/shared";
import { Badge, Chip, ErrorBanner, OutlineButton } from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

const STARTER_PROMPTS = [
  "What can I wear for college today from my wardrobe?",
  "Help me build a look matching my Style DNA.",
  "How can I style my neutral pieces for an evening outing?",
];

export default function ChatScreen() {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const data = await mobileApiFetch<ChatSession[]>("/api/chat");
      setSessions(data);
      if (data[0] && !activeSessionId) {
        setActiveSessionId(data[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load chat sessions."
      );
    }
  }, [activeSessionId]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    mobileApiFetch<ChatMessage[]>(
      `/api/chat?sessionId=${encodeURIComponent(activeSessionId)}`
    )
      .then(setMessages)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load messages.")
      );
  }, [activeSessionId]);

  async function sendPrompt(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setError(null);
    setInput("");
    try {
      const res = await mobileApiFetch<{
        session: ChatSession;
        userMessage: ChatMessage;
        assistantMessage: ChatMessage;
      }>("/api/chat", {
        method: "POST",
        body: {
          sessionId: activeSessionId ?? undefined,
          message: trimmed,
        },
      });
      if (!activeSessionId) {
        setActiveSessionId(res.session.id);
        setSessions((prev) => [
          res.session,
          ...prev.filter((s) => s.id !== res.session.id),
        ]);
      }
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
    } catch (err) {
      setInput(trimmed);
      setError(
        err instanceof Error ? err.message : "Stylo Chat could not respond."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={90}
      >
        {/* Session selector bar */}
        <View style={styles.sessionBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.sessionRow}>
              <OutlineButton
                label="+ New"
                onPress={() => {
                  setActiveSessionId(null);
                  setMessages([]);
                }}
              />
              {sessions.map((s) => (
                <Chip
                  key={s.id}
                  label={s.title.slice(0, 22)}
                  selected={activeSessionId === s.id}
                  onPress={() => setActiveSessionId(s.id)}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={styles.threadContent}>
          {error ? <ErrorBanner message={error} /> : null}

          {messages.length === 0 ? (
            <View style={styles.starterBox}>
              <Text style={styles.starterTitle}>
                Ask Stylo about your wardrobe or an upcoming plan
              </Text>
              {STARTER_PROMPTS.map((p) => (
                <Pressable
                  key={p}
                  onPress={() => void sendPrompt(p)}
                  style={styles.starterBtn}
                >
                  <Text style={styles.starterBtnText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  msg.role === "user" ? styles.userBubble : styles.aiBubble,
                ]}
              >
                {msg.role === "assistant" && msg.suggestionKind ? (
                  <Badge
                    label={msg.suggestionKind.replaceAll("_", " ")}
                    tone={
                      msg.suggestionKind === "owned_wardrobe" ? "sage" : "blush"
                    }
                  />
                ) : null}

                <Text
                  style={[
                    styles.bubbleText,
                    msg.role === "user" && styles.userBubbleText,
                  ]}
                >
                  {msg.content}
                </Text>

                {msg.referencedItems && msg.referencedItems.length > 0 ? (
                  <View style={styles.refWrap}>
                    {msg.referencedItems.map((item) => (
                      <Pressable
                        key={item.id}
                        onPress={() => router.push(`/wardrobe/${item.id}`)}
                        style={styles.refChip}
                      >
                        <Text style={styles.refChipText}>{item.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            ))
          )}

          {sending ? (
            <View style={styles.thinkingRow}>
              <ActivityIndicator color={STYLO_COLORS.primary} size="small" />
              <Text style={styles.thinkingText}>
                Stylo is checking your wardrobe…
              </Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask Stylo anything…"
            placeholderTextColor={STYLO_COLORS.textMuted}
            style={styles.composerInput}
            editable={!sending}
          />
          <Pressable
            onPress={() => void sendPrompt(input)}
            disabled={sending || !input.trim()}
            style={[
              styles.sendBtn,
              (sending || !input.trim()) && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: STYLO_COLORS.background },
  sessionBar: {
    borderBottomWidth: 1,
    borderBottomColor: STYLO_COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sessionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  threadContent: { padding: 16, gap: 12, flexGrow: 1 },
  starterBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    padding: 16,
    gap: 10,
  },
  starterTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  starterBtn: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
    padding: 12,
  },
  starterBtnText: { fontSize: 13, color: STYLO_COLORS.primary },
  bubble: {
    maxWidth: "88%",
    padding: 13,
    gap: 8,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: STYLO_COLORS.primary,
  },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
  },
  bubbleText: { fontSize: 14, lineHeight: 20, color: STYLO_COLORS.text },
  userBubbleText: { color: STYLO_COLORS.white },
  refWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: STYLO_COLORS.border,
  },
  refChip: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  refChipText: { fontSize: 11, fontWeight: "600", color: STYLO_COLORS.primary },
  thinkingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  thinkingText: { fontSize: 12, color: STYLO_COLORS.mutedBrown },
  composer: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
  },
  composerInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: STYLO_COLORS.text,
  },
  sendBtn: {
    backgroundColor: STYLO_COLORS.primary,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  sendText: { color: STYLO_COLORS.white, fontWeight: "600", fontSize: 14 },
});
