"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Loader2,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getChatService } from "@/features/chat/services/chatService";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  STYLE_TAG_LABELS,
  type ChatMessage,
  type InspirationCard,
} from "@/types/domain";
import { cn } from "@/utils/cn";

type MobilePanel = "capsule" | "style" | "ask";

interface CapsuleStaple {
  id: string;
  label: string;
  imageUrl: string;
  preferenceValue: string;
}

const CORE_CAPSULE_STAPLES: CapsuleStaple[] = [
  {
    id: "cap-cardigan",
    label: "Espresso Knit Cardigan",
    imageUrl: "/images/landing/cardigan.png",
    preferenceValue: "cropped knit cardigan",
  },
  {
    id: "cap-tank",
    label: "Ribbed White Tank",
    imageUrl: "/images/landing/tank.png",
    preferenceValue: "white ribbed tank",
  },
  {
    id: "cap-jeans",
    label: "Wide-Leg Indigo Jeans",
    imageUrl: "/images/landing/jeans-wide.png",
    preferenceValue: "wide-leg denim jeans",
  },
  {
    id: "cap-bag",
    label: "Structured Leather Bag",
    imageUrl: "/images/landing/bag.png",
    preferenceValue: "chocolate leather shoulder bag",
  },
  {
    id: "cap-belt",
    label: "Brass-Buckle Leather Belt",
    imageUrl: "/images/landing/belt.png",
    preferenceValue: "brown leather belt",
  },
  {
    id: "cap-sneakers",
    label: "Minimal Taupe Sneakers",
    imageUrl: "/images/landing/sneakers-taupe.png",
    preferenceValue: "minimal neutral sneakers",
  },
  {
    id: "cap-kurti",
    label: "Everyday Black Kurti",
    imageUrl: "/images/wardrobe/black-kurti.svg",
    preferenceValue: "black cotton kurti",
  },
  {
    id: "cap-saree",
    label: "Pastel Linen Saree",
    imageUrl: "/images/wardrobe/pastel-saree.svg",
    preferenceValue: "pastel linen saree",
  },
];

const QUICK_PROMPTS = [
  "What shoes should I wear with wide-leg jeans?",
  "How can I style a black kurti for college?",
  "Give me a clean minimal look for a warm day.",
];

const STARTER_STYLE_THUMBS = [
  { label: "Everyday Minimal", imageUrl: "/images/landing/outfit-final.png" },
  { label: "Knit & Denim", imageUrl: "/images/landing/cardigan.png" },
  { label: "Indo-Western", imageUrl: "/images/wardrobe/black-kurti.svg" },
];

function getLookImage(card: InspirationCard): string {
  if (card.id === "insp-1") {
    return "/images/landing/outfit-final.png";
  }
  return card.imageUrl;
}

function SegmentedProgress({
  total,
  filled,
}: {
  total: number;
  filled: number;
}) {
  const segments = Math.max(1, Math.min(total, 6));
  const activeCount = Math.round((filled / Math.max(1, total)) * segments);

  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}>
      {Array.from({ length: segments }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-[2px] w-full transition-colors duration-300",
            idx < activeCount ? "bg-[#171615]" : "bg-[#e5e2dc]"
          )}
        />
      ))}
    </div>
  );
}

export default function DiscoverPage() {
  const reduced = useReducedMotion();
  const styleService = getStyleDnaService();
  const chatService = getChatService();

  const {
    data: cards,
    loading,
    error,
    refetch,
  } = useServiceQuery(() => styleService.getInspirationCards(), []);

  // Responsive panel switcher for mobile/tablet (desktop shows all 3 panels side-by-side)
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("style");

  // Panel 1: Core Capsule multi-select state
  const [selectedCapsules, setSelectedCapsules] = useState<string[]>([
    "cap-cardigan",
    "cap-tank",
    "cap-jeans",
  ]);
  const [capsuleStatus, setCapsuleStatus] = useState<string | null>(null);

  // Panel 2: My Style swipe/react deck state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, "like" | "dislike" | "some">>({});
  const [swipeDir, setSwipeDir] = useState<"left" | "right" | null>(null);
  const [showSomePicker, setShowSomePicker] = useState(false);
  const [styleNotice, setStyleNotice] = useState<string | null>(null);

  // Panel 3: Ask Stylo interactive chat state
  const [chatSessionId, setChatSessionId] = useState<string | undefined>(undefined);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, chatSending]);

  async function toggleCapsule(staple: CapsuleStaple) {
    const exists = selectedCapsules.includes(staple.id);
    setSelectedCapsules((prev) =>
      exists ? prev.filter((id) => id !== staple.id) : [...prev, staple.id]
    );
    try {
      await styleService.recordSignal({
        preferenceType: "inspiration",
        preferenceValue: staple.preferenceValue,
        sentiment: exists ? "dislike" : "like",
        source: "discover",
      });
      setCapsuleStatus(
        exists
          ? `Removed "${staple.label}" from your core capsule signals.`
          : `Saved "${staple.label}" to your Style DNA.`
      );
    } catch {
      setCapsuleStatus("Could not save selection right now.");
    }
  }

  const totalLooks = cards?.length ?? 0;
  const activeLook =
    cards && currentIndex < cards.length ? cards[currentIndex] : null;
  const deckFinished = Boolean(cards && cards.length > 0 && currentIndex >= cards.length);

  async function recordLookVote(
    card: InspirationCard,
    choice: "like" | "dislike" | "some",
    specificValue?: string
  ) {
    setSwipeDir(choice === "dislike" ? "left" : "right");
    setShowSomePicker(false);
    setVotes((prev) => ({ ...prev, [card.id]: choice }));

    try {
      await styleService.recordSignal({
        preferenceType: specificValue ? "style" : "inspiration",
        preferenceValue: specificValue ?? card.title,
        sentiment: choice === "dislike" ? "dislike" : "like",
        source: "discover",
      });
      setStyleNotice(
        choice === "some" && specificValue
          ? `Saved "${specificValue}" from ${card.title} to your Style DNA.`
          : `Saved ${choice === "dislike" ? "pass" : "like"} for "${card.title}" to your Style DNA.`
      );
    } catch {
      setStyleNotice("Could not record feedback right now. Please try again.");
    }

    setCurrentIndex((prev) => prev + 1);
  }

  function handlePreviousLook() {
    setShowSomePicker(false);
    setSwipeDir(null);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }

  function handleSkipLook() {
    if (!cards || cards.length === 0) return;
    setShowSomePicker(false);
    setSwipeDir("left");
    setCurrentIndex((prev) => Math.min(cards.length, prev + 1));
  }

  function handleDragEnd(
    card: InspirationCard,
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (info.offset.x > 85) {
      void recordLookVote(card, "like");
    } else if (info.offset.x < -85) {
      void recordLookVote(card, "dislike");
    }
  }

  async function handleAskSubmit(promptText?: string) {
    const text = (promptText ?? chatInput).trim();
    if (!text || chatSending) return;

    setChatError(null);
    setChatSending(true);
    if (!promptText) setChatInput("");

    try {
      const response = await chatService.sendMessage({
        sessionId: chatSessionId,
        message: text,
        title: "Discover Style Ask",
      });
      setChatSessionId(response.session.id);
      setMessages((prev) => [
        ...prev,
        response.userMessage,
        response.assistantMessage,
      ]);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Could not reach Stylo right now. Please try again."
      );
    } finally {
      setChatSending(false);
    }
  }

  const latestAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");
  const referencedItems = latestAssistantMsg?.referencedItems ?? [];

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Discover Style Inspiration"
        description="Build your core capsule, swipe through curated western, ethnic, and Indo-western looks, and ask Stylo for instant pairing advice."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">View Style DNA</Link>
          </Button>
        }
      />

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}
      {loading ? <LoadingCardGrid count={3} /> : null}

      {!loading && !error ? (
        <>
          {/* Mobile / tablet tab switcher (desktop displays all 3 editorial panels side-by-side) */}
          <div
            role="tablist"
            aria-label="Discover panels"
            className="grid grid-cols-3 border border-[#e5e2dc] bg-[#f7f6f4] p-1 xl:hidden"
          >
            {(
              [
                { id: "capsule", label: "Core Capsule" },
                { id: "style", label: "My Style" },
                { id: "ask", label: "Ask Stylo" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mobilePanel === tab.id}
                onClick={() => setMobilePanel(tab.id)}
                className={cn(
                  "cursor-pointer px-3 py-2 text-xs font-medium tracking-wide transition-colors",
                  mobilePanel === tab.id
                    ? "bg-white text-[#141414] shadow-2xs"
                    : "text-[#6d6963] hover:text-[#141414]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 3-Panel Editorial Studio Layout matching reference */}
          <div className="grid gap-6 xl:grid-cols-3">
            {/* ===============================================================
                PANEL 1: CORE CAPSULE — "Do you own any of these items?"
               =============================================================== */}
            <section
              aria-label="Core Capsule Quiz"
              className={cn(
                "flex flex-col border border-[#e5e2dc] bg-white",
                mobilePanel === "capsule" ? "flex" : "hidden xl:flex"
              )}
            >
              {/* Top quiz bar */}
              <div className="flex items-center justify-between border-b border-[#eceae6] px-5 py-3.5">
                <span className="inline-flex items-center gap-2 font-editorial text-base text-[#171615]">
                  <ArrowLeft className="h-3.5 w-3.5 text-[#5a5651]" aria-hidden="true" />
                  Stylo Quiz
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCapsules([]);
                    setCapsuleStatus(null);
                  }}
                  className="cursor-pointer text-[11px] font-medium text-[#76726d] transition-colors hover:text-[#171615]"
                >
                  Clear all
                </button>
              </div>

              {/* Step indicator + segmented progress */}
              <div className="space-y-3 px-5 pt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-[#171615] px-2 py-0.5 text-[10px] font-semibold tracking-tight text-[#171615]">
                      {Math.min(selectedCapsules.length, CORE_CAPSULE_STAPLES.length)}/
                      {CORE_CAPSULE_STAPLES.length}
                    </span>
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#171615]">
                      Core Capsule
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobilePanel("style")}
                    className="cursor-pointer text-[#76726d] transition-colors hover:text-[#171615]"
                  >
                    Skip for now
                  </button>
                </div>

                <SegmentedProgress
                  total={CORE_CAPSULE_STAPLES.length}
                  filled={selectedCapsules.length}
                />
              </div>

              {/* Heading + grid */}
              <div className="flex flex-1 flex-col px-5 pb-5 pt-5">
                <h2 className="font-editorial text-[1.45rem] leading-snug text-[#171615]">
                  Do you own any of these items?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#76726d]">
                  Choose the items closest to the ones you have in your closet.
                </p>

                <p className="mt-4 text-[11px] font-semibold text-[#171615]">
                  Selected: {selectedCapsules.length}/{CORE_CAPSULE_STAPLES.length}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {CORE_CAPSULE_STAPLES.map((staple) => {
                    const isSelected = selectedCapsules.includes(staple.id);
                    return (
                      <button
                        key={staple.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => void toggleCapsule(staple)}
                        className={cn(
                          "group relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden p-4 transition-all",
                          isSelected
                            ? "border-[1.5px] border-[#171615] bg-white"
                            : "border border-[#f0eeea] bg-[#f8f7f5] hover:border-[#cfc9c0]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute right-2.5 top-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full transition-all",
                            isSelected
                              ? "bg-[#171615] text-white"
                              : "border border-[#d5d0c9] bg-white/80 text-transparent group-hover:border-[#9e9890]"
                          )}
                        >
                          <Check className="h-3 w-3 stroke-[2.5]" />
                        </span>

                        <div className="relative h-full w-full">
                          <Image
                            src={staple.imageUrl}
                            alt={staple.label}
                            fill
                            sizes="150px"
                            className="object-contain object-center mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.04]"
                          />
                        </div>

                        <span className="sr-only">{staple.label}</span>
                      </button>
                    );
                  })}
                </div>

                {capsuleStatus ? (
                  <p className="mt-3 text-[11px] text-[#5c5751]" role="status">
                    {capsuleStatus}
                  </p>
                ) : null}
              </div>
            </section>

            {/* ===============================================================
                PANEL 2: MY STYLE — "Would you wear this look?"
               =============================================================== */}
            <section
              aria-label="My Style Swipe Quiz"
              className={cn(
                "flex flex-col border border-[#e5e2dc] bg-white",
                mobilePanel === "style" ? "flex" : "hidden xl:flex"
              )}
            >
              {/* Top quiz bar */}
              <div className="flex items-center justify-between border-b border-[#eceae6] px-5 py-3.5">
                <span className="inline-flex items-center gap-2 font-editorial text-base text-[#171615]">
                  <ArrowLeft className="h-3.5 w-3.5 text-[#5a5651]" aria-hidden="true" />
                  Stylo Quiz
                </span>
                <span className="text-[11px] text-[#76726d]">
                  {Object.keys(votes).length} rated
                </span>
              </div>

              {/* Step pill + segmented progress */}
              <div className="space-y-3 px-5 pt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-[#171615] px-2 py-0.5 text-[10px] font-semibold tracking-tight text-[#171615]">
                      {Math.min(currentIndex + 1, Math.max(1, totalLooks))}/
                      {Math.max(1, totalLooks)}
                    </span>
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#171615]">
                      My Style
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSkipLook}
                    disabled={!activeLook}
                    className="cursor-pointer text-[#76726d] transition-colors hover:text-[#171615] disabled:opacity-40"
                  >
                    Skip for now
                  </button>
                </div>

                <SegmentedProgress
                  total={Math.max(1, totalLooks)}
                  filled={Math.min(currentIndex + 1, totalLooks)}
                />
              </div>

              {/* Swipeable Look Deck */}
              <div className="flex flex-1 flex-col px-5 pb-5 pt-5">
                <h2 className="font-editorial text-[1.45rem] leading-snug text-[#171615]">
                  Would you wear this look?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#76726d]">
                  Swipe to pick yes or no, or tap Some to pick specific elements.
                </p>

                {activeLook ? (
                  <>
                    <div className="relative mt-4 flex-1">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeLook.id}
                          drag={reduced ? false : "x"}
                          dragConstraints={{ left: 0, right: 0 }}
                          dragElastic={0.45}
                          onDragEnd={(e, info) =>
                            handleDragEnd(activeLook, e, info)
                          }
                          initial={
                            reduced
                              ? undefined
                              : { opacity: 0, scale: 0.97, y: 8 }
                          }
                          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                          exit={
                            reduced
                              ? undefined
                              : {
                                  opacity: 0,
                                  x: swipeDir === "left" ? -140 : 140,
                                  rotate: swipeDir === "left" ? -6 : 6,
                                  transition: { duration: 0.22 },
                                }
                          }
                          transition={{ duration: 0.24 }}
                          className="relative aspect-[4/5] w-full cursor-grab overflow-hidden bg-[#eae9e6] active:cursor-grabbing"
                        >
                          <Image
                            src={getLookImage(activeLook)}
                            alt={activeLook.title}
                            fill
                            sizes="(max-width: 1280px) 100vw, 380px"
                            className="pointer-events-none object-contain object-center p-4"
                          />

                          {/* Subtle editorial caption overlay at bottom */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171615]/72 via-[#171615]/32 to-transparent px-4 pb-3.5 pt-10 text-white">
                            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/80">
                              {STYLE_TAG_LABELS[activeLook.style]} ·{" "}
                              {activeLook.culturalContext.replaceAll("_", "-")}
                            </p>
                            <p className="mt-0.5 font-editorial text-lg leading-snug">
                              {activeLook.title}
                            </p>
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      {/* Optional "Some" picker popover for picking specific elements */}
                      {showSomePicker ? (
                        <div className="mt-3 border border-[#e5e2dc] bg-[#faf9f7] p-3">
                          <p className="text-[11px] font-medium text-[#171615]">
                            What specifically works for you in this look?
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {[
                              `${STYLE_TAG_LABELS[activeLook.style]} vibe`,
                              `${activeLook.fit} fit`,
                              ...activeLook.colors.map(
                                (c) => `${c.replaceAll("_", " ")} tone`
                              ),
                            ].map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() =>
                                  void recordLookVote(activeLook, "some", tag)
                                }
                                className="cursor-pointer border border-[#d6d1ca] bg-white px-2.5 py-1 text-[11px] capitalize text-[#171615] transition-colors hover:border-[#171615] hover:bg-[#171615] hover:text-white"
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {/* Centered look counter matching "1/20" in reference */}
                      <p className="mt-3 text-center text-[11px] tabular-nums text-[#76726d]">
                        {currentIndex + 1}/{totalLooks}
                      </p>
                    </div>

                    {/* 4 Signature Circular Action Buttons: Previous, No, Some, Yes */}
                    <div className="mt-4 grid grid-cols-4 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handlePreviousLook}
                        disabled={currentIndex === 0}
                        className="group flex cursor-pointer flex-col items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#5e5a54] shadow-2xs transition-colors group-hover:border-[#171615] group-hover:text-[#171615]">
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] text-[#6d6963]">
                          Previous
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void recordLookVote(activeLook, "dislike")}
                        className="group flex cursor-pointer flex-col items-center gap-1.5"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#c84b31] shadow-2xs transition-colors group-hover:border-[#c84b31] group-hover:bg-[#fdf2ef]">
                          <X className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] text-[#6d6963]">No</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSomePicker((prev) => !prev)}
                        aria-expanded={showSomePicker}
                        className="group flex cursor-pointer flex-col items-center gap-1.5"
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-full border bg-white text-sm font-semibold shadow-2xs transition-colors",
                            showSomePicker
                              ? "border-[#171615] bg-[#171615] text-white"
                              : "border-[#e3dfd9] text-[#4c4843] group-hover:border-[#171615]"
                          )}
                        >
                          ?
                        </span>
                        <span className="text-[11px] text-[#6d6963]">Some</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void recordLookVote(activeLook, "like")}
                        className="group flex cursor-pointer flex-col items-center gap-1.5"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#2e7d4a] shadow-2xs transition-colors group-hover:border-[#2e7d4a] group-hover:bg-[#eff8f2]">
                          <Check className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] text-[#6d6963]">Yes</span>
                      </button>
                    </div>
                  </>
                ) : deckFinished ? (
                  <div className="mt-6 flex flex-1 flex-col items-center justify-center border border-dashed border-[#dfd9d1] bg-[#faf9f7] px-6 py-10 text-center">
                    <p className="font-editorial text-xl text-[#171615]">
                      Style deck complete
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6d6963]">
                      Your reactions have been logged to your Style DNA with
                      timestamps.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setCurrentIndex(0);
                          setSwipeDir(null);
                        }}
                      >
                        Review looks again
                      </Button>
                      <Button asChild size="sm">
                        <Link href="/style-dna">Open Style DNA</Link>
                      </Button>
                    </div>
                  </div>
                ) : null}

                {styleNotice ? (
                  <p className="mt-3 text-center text-[11px] text-[#5c5751]" role="status">
                    {styleNotice}
                  </p>
                ) : null}
              </div>
            </section>

            {/* ===============================================================
                PANEL 3: ASK STYLO — Sage Editorial Assistant Panel
               =============================================================== */}
            <section
              aria-label="Ask Stylo"
              className={cn(
                "flex flex-col border border-[#e5e2dc] bg-white",
                mobilePanel === "ask" ? "flex" : "hidden xl:flex"
              )}
            >
              {/* Centered editorial header matching "Ask Lily Noir" */}
              <div className="relative flex items-center justify-center border-b border-[#eceae6] px-5 py-3.5">
                <h2 className="font-editorial text-lg text-[#171615]">
                  Ask Stylo
                </h2>
                <Link
                  href="/chat"
                  title="Open full Stylo Chat"
                  aria-label="Open full Stylo Chat"
                  className="absolute right-4 inline-flex h-7 w-7 items-center justify-center text-[#76726d] transition-colors hover:text-[#171615]"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Conversation canvas */}
              <div
                ref={chatScrollRef}
                className="flex flex-1 flex-col justify-between space-y-4 overflow-y-auto px-5 py-5"
              >
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <>
                      {/* Starter prompt preview + real interactive sage guidance card */}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void handleAskSubmit(QUICK_PROMPTS[0])}
                          className="max-w-[88%] cursor-pointer bg-[#f3f2ef] px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#262422] transition-colors hover:bg-[#eae8e3]"
                        >
                          {QUICK_PROMPTS[0]}
                        </button>
                      </div>

                      <div className="bg-[#e1ebd3] p-4 text-[#232b1d]">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold tracking-wide text-[#1d2418]">
                            Stylo
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[#49573c]">
                            Personal Stylist
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed">
                          Ask about any piece in your wardrobe, footwear pairings,
                          or occasion dressing. Stylo checks your owned clothes
                          first and clearly separates general styling ideas.
                        </p>
                        <div className="mt-3 space-y-1.5 border-t border-[#c9d7b6] pt-3">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#49573c]">
                            Try asking
                          </p>
                          <div className="flex flex-col gap-1.5">
                            {QUICK_PROMPTS.map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => void handleAskSubmit(q)}
                                className="cursor-pointer text-left text-xs text-[#232b1d] underline-offset-2 hover:underline"
                              >
                                → {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    messages.map((msg) =>
                      msg.role === "user" ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[88%] bg-[#f3f2ef] px-3.5 py-2.5 text-xs leading-relaxed text-[#1f1d1b]">
                            {msg.content}
                          </div>
                        </div>
                      ) : (
                        <div
                          key={msg.id}
                          className="bg-[#e1ebd3] p-4 text-[#232b1d]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold tracking-wide text-[#1d2418]">
                              Stylo
                            </span>
                            {msg.suggestionKind ? (
                              <span className="text-[10px] uppercase tracking-[0.12em] text-[#49573c]">
                                {msg.suggestionKind.replaceAll("_", " ")}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed">
                            {msg.content}
                          </p>
                        </div>
                      )
                    )
                  )}

                  {chatSending ? (
                    <div className="flex items-center gap-2 bg-[#e1ebd3]/70 px-4 py-3 text-xs text-[#313c28]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Styling an answer from your wardrobe…
                    </div>
                  ) : null}

                  {chatError ? (
                    <Alert variant="destructive" className="text-xs">
                      {chatError}
                    </Alert>
                  ) : null}
                </div>

                {/* Horizontal thumbnail strip beneath the sage card (real owned references when returned) */}
                <div className="pt-2">
                  <div className="grid grid-cols-3 gap-2">
                    {referencedItems.length > 0
                      ? referencedItems.slice(0, 3).map((item) => (
                          <Link
                            key={item.id}
                            href={`/wardrobe/${item.id}`}
                            className="group flex flex-col border border-[#eceae6] bg-[#faf9f7] p-2 transition-colors hover:border-[#171615]"
                          >
                            <div className="relative aspect-[3/4] w-full">
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                sizes="110px"
                                className="object-contain object-center mix-blend-multiply"
                              />
                            </div>
                            <span className="mt-1.5 truncate text-center text-[10px] text-[#55514b]">
                              {item.name}
                            </span>
                          </Link>
                        ))
                      : STARTER_STYLE_THUMBS.map((thumb) => (
                          <div
                            key={thumb.label}
                            className="flex flex-col border border-[#eceae6] bg-[#faf9f7] p-2"
                          >
                            <div className="relative aspect-[3/4] w-full">
                              <Image
                                src={thumb.imageUrl}
                                alt={thumb.label}
                                fill
                                sizes="110px"
                                className="object-contain object-center mix-blend-multiply"
                              />
                            </div>
                            <span className="mt-1.5 truncate text-center text-[10px] text-[#6d6963]">
                              {thumb.label}
                            </span>
                          </div>
                        ))}
                  </div>
                </div>
              </div>

              {/* Clean bottom message composer matching reference */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAskSubmit();
                }}
                className="flex items-center gap-2 border-t border-[#eceae6] p-4"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Send a message..."
                  aria-label="Ask Stylo a styling question"
                  className="h-10 flex-1 border border-[#dfdcd6] bg-white px-3 text-xs text-[#171615] placeholder:text-[#9a958e] focus:border-[#171615] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatSending || !chatInput.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center bg-[#141414] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {chatSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </form>
            </section>
          </div>
        </>
      ) : null}
    </FadeIn>
  );
}
