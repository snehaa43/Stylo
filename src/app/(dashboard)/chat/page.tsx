"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageCircle, Plus, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getChatService } from "@/features/chat/services/chatService";
import { useServiceQuery } from "@/hooks/use-service-query";
import type { ChatMessage } from "@/types/domain";
import { cn } from "@/utils/cn";

export default function StyloChatPage() {
  const service = getChatService();
  const {
    data: sessions,
    loading,
    error,
    refetch,
    setData: setSessions,
  } = useServiceQuery(() => service.listSessions(), []);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSessionId && sessions && sessions.length > 0) {
      setActiveSessionId(sessions[0]!.id);
    }
  }, [activeSessionId, sessions]);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setMessagesLoading(true);
    service
      .getMessages(activeSessionId)
      .then((res) => {
        if (!cancelled) setMessages(res);
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSessionId, service]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setSending(true);
    setSendError(null);
    try {
      const response = await service.sendMessage({
        sessionId: activeSessionId ?? undefined,
        message: trimmed,
      });
      setInput("");
      if (!activeSessionId) {
        setActiveSessionId(response.session.id);
        setSessions((prev) => [response.session, ...(prev ?? [])]);
      }
      setMessages((prev) => [
        ...prev,
        response.userMessage,
        response.assistantMessage,
      ]);
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Stylo Assistant could not respond right now."
      );
    } finally {
      setSending(false);
    }
  }

  if (loading) return <LoadingCardGrid count={2} />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Stylo Chat Assistant"
        description="Ask natural-language styling questions grounded strictly in your authorized wardrobe and Style DNA. Owned items are always clearly separated from general styling ideas."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Session list */}
        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base">Sessions</CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setActiveSessionId(null);
                setMessages([]);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New chat
            </Button>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {!sessions || sessions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No conversations yet. Start asking a fashion question on the
                right.
              </p>
            ) : (
              sessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setActiveSessionId(session.id)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    activeSessionId === session.id
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  <p className="truncate font-medium">{session.title}</p>
                  <p
                    className={cn(
                      "text-[11px]",
                      activeSessionId === session.id
                        ? "text-primary-foreground/75"
                        : "text-muted-foreground"
                    )}
                  >
                    {new Date(session.createdAt).toLocaleDateString()}
                  </p>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Active conversation */}
        <Card className="flex flex-col lg:col-span-8">
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle
                className="h-4 w-4 text-accent-foreground"
                aria-hidden="true"
              />
              Conversation
            </CardTitle>
            <CardDescription>
              Scoped strictly to your account&apos;s wardrobe and Style DNA.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4">
            <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {messagesLoading ? (
                <p className="text-sm text-muted-foreground">
                  Loading conversation…
                </p>
              ) : messages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/35 p-6 text-center text-sm text-muted-foreground">
                  Ask anything — e.g., &ldquo;What can I wear for college
                  traditional day from my wardrobe?&rdquo; or &ldquo;Help me
                  restyle my ivory linen shirt.&rdquo;
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "ml-auto bg-primary text-primary-foreground"
                        : "mr-auto border border-border bg-muted/45 text-foreground"
                    )}
                  >
                    {msg.role === "assistant" && msg.suggestionKind ? (
                      <div className="mb-1.5">
                        <Badge
                          variant={
                            msg.suggestionKind === "owned_wardrobe"
                              ? "sage"
                              : msg.suggestionKind === "mixed"
                                ? "blush"
                                : "outline"
                          }
                          className="text-[10px]"
                        >
                          {msg.suggestionKind === "owned_wardrobe"
                            ? "Owned wardrobe items"
                            : msg.suggestionKind === "mixed"
                              ? "Owned wardrobe + general tip"
                              : "General advice"}
                        </Badge>
                      </div>
                    ) : null}
                    <p>{msg.content}</p>
                    {msg.referencedItems && msg.referencedItems.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.referencedItems.map((item) => (
                          <Link
                            key={item.id}
                            href={`/wardrobe/${item.id}`}
                            className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-foreground hover:bg-muted"
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>

            {sendError ? <ErrorState message={sendError} /> : null}

            <form onSubmit={handleSend} className="flex gap-2 border-t border-border pt-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Stylo about your wardrobe or an upcoming event…"
                aria-label="Message Stylo assistant"
                disabled={sending}
              />
              <Button type="submit" disabled={sending || !input.trim()}>
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                Send
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}
