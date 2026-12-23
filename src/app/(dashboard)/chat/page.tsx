"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, MessageCircle, Plus, Send, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getChatService } from "@/features/chat/services/chatService";
import { useServiceQuery } from "@/hooks/use-service-query";
import type { ChatMessage } from "@/types/domain";
import { cn } from "@/utils/cn";

const STARTER_PROMPTS = [
  "What can I wear for college today from my wardrobe?",
  "Help me put together an outfit that matches my Style DNA.",
  "How can I style my favourite neutral pieces for an evening outing?",
  "Suggest an easy, comfortable travel look using what I own.",
];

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
  const [hasInitializedSelection, setHasInitializedSelection] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasInitializedSelection && sessions && sessions.length > 0) {
      const first = sessions[0];
      if (first) {
        setActiveSessionId(first.id);
      }
      setHasInitializedSelection(true);
    }
  }, [hasInitializedSelection, sessions]);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      setMessagesError(null);
      return;
    }
    let cancelled = false;
    setMessagesLoading(true);
    setMessagesError(null);
    service
      .getMessages(activeSessionId)
      .then((res) => {
        if (!cancelled) setMessages(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setMessagesError(
            err instanceof Error
              ? err.message
              : "Could not load conversation messages."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSessionId, service]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingUserText]);

  async function submitPrompt(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setSendError(null);
    setPendingUserText(trimmed);
    setInput("");

    try {
      const response = await service.sendMessage({
        sessionId: activeSessionId ?? undefined,
        message: trimmed,
      });

      const isNewSession = !activeSessionId;
      if (isNewSession) {
        setActiveSessionId(response.session.id);
        setHasInitializedSelection(true);
        setSessions((prev) => [
          response.session,
          ...(prev ?? []).filter((s) => s.id !== response.session.id),
        ]);
      }

      setMessages((prev) => [
        ...prev,
        response.userMessage,
        response.assistantMessage,
      ]);
    } catch (err) {
      setInput(trimmed);
      setSendError(
        err instanceof Error
          ? err.message
          : "Stylo Assistant could not respond right now. Please try again."
      );
    } finally {
      setPendingUserText(null);
      setSending(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    await submitPrompt(input);
  }

  async function handleDeleteSession(
    e: React.MouseEvent,
    sessionId: string
  ) {
    e.stopPropagation();
    if (deletingId) return;
    setDeletingId(sessionId);
    setSendError(null);
    try {
      await service.deleteSession(sessionId);
      setSessions((prev) => (prev ?? []).filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Could not delete chat session right now."
      );
    } finally {
      setDeletingId(null);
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
        <aside className="flex flex-col border border-border bg-white lg:col-span-4">
          <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-editorial text-lg font-medium text-[#3b2112]">
              Sessions
            </h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-none border-[#d6c9bc] text-[#3b2112] hover:bg-[#faf7f2]"
              onClick={() => {
                setActiveSessionId(null);
                setMessages([]);
                setSendError(null);
                setMessagesError(null);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New chat
            </Button>
          </div>

          <div className="max-h-[480px] flex-1 space-y-1.5 overflow-y-auto p-4">
            {!sessions || sessions.length === 0 ? (
              <p className="border border-dashed border-border bg-[#faf7f2]/60 p-4 text-xs leading-relaxed text-muted-foreground">
                No conversations yet. Pick a starter prompt or ask a fashion
                question on the right.
              </p>
            ) : (
              sessions.map((session) => {
                const isSelected = activeSessionId === session.id;
                return (
                  <div
                    key={session.id}
                    className={cn(
                      "group flex items-center justify-between gap-2 border transition-colors",
                      isSelected
                        ? "border-[#3b2112] bg-[#3b2112] text-white"
                        : "border-transparent bg-transparent text-foreground hover:border-[#e5dfd7] hover:bg-[#faf7f2]"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSessionId(session.id);
                        setSendError(null);
                      }}
                      className="min-w-0 flex-1 px-3 py-2.5 text-left text-sm"
                    >
                      <p className="truncate font-medium">{session.title}</p>
                      <p
                        className={cn(
                          "mt-0.5 text-[11px]",
                          isSelected
                            ? "text-white/75"
                            : "text-muted-foreground"
                        )}
                      >
                        {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete conversation ${session.title}`}
                      disabled={deletingId === session.id}
                      onClick={(e) => handleDeleteSession(e, session.id)}
                      className={cn(
                        "mr-2 p-1.5 transition-opacity focus:opacity-100",
                        isSelected
                          ? "text-white/70 hover:text-white"
                          : "text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"
                      )}
                    >
                      {deletingId === session.id ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Active conversation */}
        <section className="flex min-h-[520px] flex-col border border-border bg-white lg:col-span-8">
          <div className="border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 font-editorial text-lg font-medium text-[#3b2112]">
              <MessageCircle
                className="h-4 w-4 text-[#56331c]"
                aria-hidden="true"
              />
              Conversation
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Scoped strictly to your account&apos;s available wardrobe and
              Style DNA.
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div className="max-h-[420px] flex-1 space-y-3 overflow-y-auto pr-1">
              {messagesLoading ? (
                <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2
                    className="h-4 w-4 animate-spin text-[#56331c]"
                    aria-hidden="true"
                  />
                  Loading conversation…
                </div>
              ) : messagesError ? (
                <ErrorState message={messagesError} />
              ) : messages.length === 0 && !pendingUserText ? (
                <div className="space-y-4 border border-dashed border-[#d6c9bc] bg-[#faf7f2]/60 p-6">
                  <div className="space-y-1 text-center">
                    <p className="font-editorial text-base text-[#3b2112]">
                      Ask Stylo anything about your wardrobe or an upcoming plan
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Try one of these prompts or type your own question below.
                    </p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={sending}
                        onClick={() => submitPrompt(prompt)}
                        className="border border-[#e5dfd7] bg-white px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#3b2112] transition-colors hover:border-[#3b2112] hover:bg-[#faf7f2]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "max-w-[90%] px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "ml-auto bg-[#3b2112] text-white"
                          : "mr-auto border border-[#e5dfd7] bg-[#faf7f2]/75 text-foreground"
                      )}
                    >
                      {msg.role === "assistant" && msg.suggestionKind ? (
                        <div className="mb-2">
                          <Badge
                            variant={
                              msg.suggestionKind === "owned_wardrobe"
                                ? "sage"
                                : msg.suggestionKind === "mixed"
                                  ? "blush"
                                  : "outline"
                            }
                            className="rounded-none text-[10px] uppercase tracking-wider"
                          >
                            {msg.suggestionKind === "owned_wardrobe"
                              ? "Owned wardrobe items"
                              : msg.suggestionKind === "mixed"
                                ? "Owned wardrobe + general tip"
                                : "General advice"}
                          </Badge>
                        </div>
                      ) : null}

                      <p className="whitespace-pre-line">{msg.content}</p>

                      {msg.referencedItems && msg.referencedItems.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#e5dfd7] pt-2.5">
                          {msg.referencedItems.map((item) => (
                            <Link
                              key={item.id}
                              href={`/wardrobe/${item.id}`}
                              className="border border-[#d6c9bc] bg-white px-2.5 py-1 text-xs font-medium text-[#3b2112] transition-colors hover:border-[#3b2112] hover:bg-[#faf7f2]"
                            >
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}

                  {pendingUserText ? (
                    <>
                      <div className="ml-auto max-w-[90%] bg-[#3b2112] px-4 py-3 text-sm leading-relaxed text-white">
                        <p className="whitespace-pre-line">{pendingUserText}</p>
                      </div>
                      <div className="mr-auto flex items-center gap-2 border border-[#e5dfd7] bg-[#faf7f2]/75 px-4 py-3 text-xs text-[#56331c]">
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Stylo is checking your wardrobe and Style DNA…
                      </div>
                    </>
                  ) : null}
                </>
              )}
              <div ref={threadEndRef} />
            </div>

            {sendError ? <ErrorState message={sendError} /> : null}

            <form
              onSubmit={handleSend}
              className="flex gap-2 border-t border-border pt-4"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Stylo about your wardrobe or an upcoming event…"
                aria-label="Message Stylo assistant"
                disabled={sending}
                className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
              />
              <Button
                type="submit"
                disabled={sending || !input.trim()}
                className="rounded-none bg-[#3b2112] text-white hover:bg-[#56331c]"
              >
                {sending ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                Send
              </Button>
            </form>
          </div>
        </section>
      </div>
    </FadeIn>
  );
}
