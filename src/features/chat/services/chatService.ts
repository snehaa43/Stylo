import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type { ChatSendInput } from "@/lib/validations/chat";
import type { ChatMessage, ChatSession } from "@/types/domain";

export interface ChatSendResponse {
  session: ChatSession;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface ChatService {
  listSessions(): Promise<ChatSession[]>;
  getMessages(sessionId: string): Promise<ChatMessage[]>;
  sendMessage(input: ChatSendInput): Promise<ChatSendResponse>;
  deleteSession(sessionId: string): Promise<void>;
}

const mockChatService: ChatService = {
  async listSessions() {
    const store = getMockStore();
    return [...store.chatSessions];
  },

  async getMessages(sessionId) {
    const store = getMockStore();
    return [...(store.chatMessages[sessionId] ?? [])];
  },

  async sendMessage(input) {
    const store = getMockStore();
    const now = new Date().toISOString();

    let session = input.sessionId
      ? store.chatSessions.find((s) => s.id === input.sessionId)
      : undefined;

    if (!session) {
      session = {
        id: `chat-${Date.now()}`,
        userId: store.styleProfile.userId,
        title: input.title?.trim() || input.message.slice(0, 48),
        createdAt: now,
      };
      store.chatSessions.unshift(session);
      store.chatMessages[session.id] = [];
    }

    const userMessage: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      sessionId: session.id,
      role: "user",
      content: input.message,
      createdAt: now,
    };

    const available = store.wardrobe.filter((w) => w.status === "available");
    const lower = input.message.toLowerCase();
    const matched = available.filter(
      (w) =>
        lower.includes(w.category) ||
        lower.includes(w.color.toLowerCase()) ||
        w.name
          .toLowerCase()
          .split(" ")
          .some((word) => word.length > 3 && lower.includes(word))
    );

    const picked = (matched.length > 0 ? matched : available).slice(0, 2);

    const assistantMessage: ChatMessage = {
      id: `msg-a-${Date.now() + 1}`,
      sessionId: session.id,
      role: "assistant",
      content:
        picked.length > 0
          ? `Owned wardrobe suggestion: start with your ${picked.map((p) => p.name).join(" and ")}. General styling tip (not from your closet): keep accessories understated so the silhouette stays comfortable and balanced.`
          : "General styling guidance: add a few items to your Digital Wardrobe so I can build combinations strictly from clothes you already own.",
      referencedItems: picked,
      suggestionKind: picked.length > 0 ? "mixed" : "general_advice",
      createdAt: new Date(Date.now() + 100).toISOString(),
    };

    store.chatMessages[session.id] = [
      ...(store.chatMessages[session.id] ?? []),
      userMessage,
      assistantMessage,
    ];

    return { session, userMessage, assistantMessage };
  },

  async deleteSession(sessionId) {
    const store = getMockStore();
    store.chatSessions = store.chatSessions.filter((s) => s.id !== sessionId);
    delete store.chatMessages[sessionId];
  },
};

const httpChatService: ChatService = {
  async listSessions() {
    return apiFetch<ChatSession[]>("/api/chat");
  },
  async getMessages(sessionId) {
    return apiFetch<ChatMessage[]>(
      `/api/chat?sessionId=${encodeURIComponent(sessionId)}`
    );
  },
  async sendMessage(input) {
    return apiFetch<ChatSendResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async deleteSession(sessionId) {
    await apiFetch<{ deleted: boolean }>(
      `/api/chat?sessionId=${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
  },
};

export function getChatService(): ChatService {
  return isMockModeEnabled() ? mockChatService : httpChatService;
}
