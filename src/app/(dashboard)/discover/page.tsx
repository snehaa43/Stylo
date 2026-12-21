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
  ArrowRight,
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
  COLOR_PALETTE_OPTIONS,
  COMFORT_OPTIONS,
  FIT_OPTIONS,
  STYLE_TAG_LABELS,
  STYLE_TAGS,
  type ChatMessage,
  type InspirationCard,
} from "@/types/domain";
import { cn } from "@/utils/cn";

type QuizStep = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_META: Record<
  QuizStep,
  { label: string; shortLabel: string; heading: string; subtitle: string }
> = {
  1: {
    label: "MY STYLE",
    shortLabel: "My Style",
    heading: "Would you wear this look?",
    subtitle:
      "Swipe left or right, or tap No, Some, or Yes. Answer to unlock the next section.",
  },
  2: {
    label: "COLOUR PALETTE",
    shortLabel: "Colours",
    heading: "Which colours feel most like you?",
    subtitle:
      "Pick the shades you reach for most often so Stylo builds palettes you actually enjoy wearing.",
  },
  3: {
    label: "FIT & SILHOUETTE",
    shortLabel: "Fits",
    heading: "How do you like your clothes to fit?",
    subtitle:
      "Choose your favourite silhouettes and optionally mark any styles you prefer to avoid.",
  },
  4: {
    label: "STYLE & COMFORT",
    shortLabel: "Style & Comfort",
    heading: "What defines your everyday dressing?",
    subtitle:
      "Select your go-to aesthetics — western, Indian, or Indo-western — plus daily comfort priorities.",
  },
  5: {
    label: "CORE CAPSULE",
    shortLabel: "Core Capsule",
    heading: "Do you own any of these items?",
    subtitle:
      "Choose the staples closest to what you already have in your closet.",
  },
  6: {
    label: "STYLE SNAPSHOT",
    shortLabel: "Summary",
    heading: "Your Style DNA is updated",
    subtitle:
      "Here is a summary of your real answers saved to your Stylo profile.",
  },
};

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

const COLOR_SWATCH_META: Record<
  (typeof COLOR_PALETTE_OPTIONS)[number],
  { label: string; hex: string }
> = {
  ivory: { label: "Ivory", hex: "#f7f3e8" },
  beige: { label: "Beige", hex: "#dfd2be" },
  black: { label: "Black", hex: "#1b1a19" },
  white: { label: "White", hex: "#ffffff" },
  navy: { label: "Navy", hex: "#20324a" },
  olive: { label: "Olive", hex: "#626b48" },
  pastel_blush: { label: "Pastel Blush", hex: "#efd5d3" },
  sage: { label: "Sage", hex: "#b8c7b2" },
  terracotta: { label: "Terracotta", hex: "#c76a4a" },
  mustard: { label: "Mustard", hex: "#d6a23d" },
  maroon: { label: "Maroon", hex: "#6e2632" },
  indigo: { label: "Indigo", hex: "#35496e" },
  lavender: { label: "Lavender", hex: "#cfc6e2" },
  grey: { label: "Grey", hex: "#9e9d99" },
};

const FIT_DESCRIPTIONS: Record<(typeof FIT_OPTIONS)[number], string> = {
  relaxed: "Easy drape with breathing room for long days",
  regular: "Balanced everyday cut — neither tight nor baggy",
  tailored: "Clean lines and neat shoulder-to-waist structure",
  oversized: "Intentionally roomy, effortless modern proportions",
  flowy: "Soft movement ideal for kurtis, dresses, and sarees",
  structured: "Crisp silhouettes with defined shape and polish",
};

const COMFORT_LABELS: Record<(typeof COMFORT_OPTIONS)[number], string> = {
  breathable_fabrics: "Breathable cotton & linen",
  easy_commute: "Easy for daily commutes",
  modest_coverage: "Comfortable modest coverage",
  lightweight_layers: "Lightweight layering",
  all_day_footwear: "All-day walkable footwear",
  low_maintenance: "Low-maintenance, fuss-free fabrics",
};

const QUICK_PROMPTS = [
  "What shoes should I wear with wide-leg jeans?",
  "How can I style a black kurti for college?",
  "Suggest a clean everyday look for warm weather.",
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

function SegmentedProgress({ step, total = 6 }: { step: number; total?: number }) {
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      aria-label={`Step ${step} of ${total}`}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-[2px] w-full transition-colors duration-300",
            idx < step ? "bg-[#171615]" : "bg-[#e5e2dc]"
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

  const { data, loading, error, refetch } = useServiceQuery(async () => {
    const [cards, styleDna] = await Promise.all([
      styleService.getInspirationCards(),
      styleService.getStyleDna(),
    ]);
    return { cards, styleDna };
  }, []);

  // Progressive quiz state — only shows the active section; advances as each section is answered
  const [step, setStep] = useState<QuizStep>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [savingStep, setSavingStep] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  // Step 1: My Style swipe deck
  const [lookIndex, setLookIndex] = useState(0);
  const [lookVotes, setLookVotes] = useState<
    Record<string, "like" | "dislike" | "some">
  >({});
  const [swipeDir, setSwipeDir] = useState<"left" | "right" | null>(null);
  const [showSomePicker, setShowSomePicker] = useState(false);

  // Real user answers hydrated from Style DNA (no fake defaults)
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFits, setSelectedFits] = useState<string[]>([]);
  const [dislikedStyles, setDislikedStyles] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedComfort, setSelectedComfort] = useState<string[]>([]);
  const [selectedCapsules, setSelectedCapsules] = useState<string[]>([]);

  // Ask Stylo side panel state
  const [chatSessionId, setChatSessionId] = useState<string | undefined>(
    undefined
  );
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Hydrate real saved Style DNA answers once loaded
  useEffect(() => {
    if (!data || hydratedRef.current) return;
    hydratedRef.current = true;
    const { profile, signals } = data.styleDna;
    setSelectedColors(profile.preferredColors ?? []);
    setSelectedFits(profile.preferredFits ?? []);
    setDislikedStyles(profile.dislikedStyles ?? []);
    setSelectedStyles(profile.preferredStyles ?? []);
    setSelectedComfort(profile.comfortPreferences ?? []);

    // Hydrate any capsule staples the user previously liked in Discover
    const likedDiscoverValues = new Set(
      signals
        .filter((s) => s.source === "discover" && s.sentiment === "like")
        .map((s) => s.preferenceValue.toLowerCase())
    );
    const matchedCapsules = CORE_CAPSULE_STAPLES.filter((cap) =>
      likedDiscoverValues.has(cap.preferenceValue.toLowerCase())
    ).map((cap) => cap.id);
    setSelectedCapsules(matchedCapsules);
  }, [data]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, chatSending]);

  const cards = data?.cards ?? [];
  const totalLooks = cards.length;
  const activeLook = lookIndex < totalLooks ? cards[lookIndex] : null;
  const ratedLookCount = Object.keys(lookVotes).length;

  function markCompletedAndAdvance(fromStep: QuizStep, nextStep: QuizStep) {
    setCompletedSteps((prev) =>
      prev.includes(fromStep) ? prev : [...prev, fromStep]
    );
    setSaveError(null);
    setStep(nextStep);
  }

  function toggleValue(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }

  async function persistStyleProfile(overrides?: {
    preferredStyles?: string[];
    preferredColors?: string[];
    preferredFits?: string[];
    dislikedStyles?: string[];
    comfortPreferences?: string[];
  }) {
    const payload = {
      preferredStyles: overrides?.preferredStyles ?? selectedStyles,
      preferredColors: overrides?.preferredColors ?? selectedColors,
      preferredFits: overrides?.preferredFits ?? selectedFits,
      dislikedStyles: overrides?.dislikedStyles ?? dislikedStyles,
      comfortPreferences: overrides?.comfortPreferences ?? selectedComfort,
    };
    await styleService.saveStyleDna(payload);
  }

  // Step 1 handler: vote on an inspiration look; auto-advances to Step 2 after final look
  async function handleLookVote(
    card: InspirationCard,
    choice: "like" | "dislike" | "some",
    specificValue?: string
  ) {
    setSwipeDir(choice === "dislike" ? "left" : "right");
    setShowSomePicker(false);
    setSaveError(null);
    setLookVotes((prev) => ({ ...prev, [card.id]: choice }));

    // Merge liked style into real selectedStyles if user liked the look
    let nextStyles = selectedStyles;
    if (choice === "like" && !selectedStyles.includes(card.style)) {
      nextStyles = [...selectedStyles, card.style];
      setSelectedStyles(nextStyles);
    }

    try {
      await styleService.recordSignal({
        preferenceType: specificValue ? "style" : "inspiration",
        preferenceValue: specificValue ?? card.title,
        sentiment: choice === "dislike" ? "dislike" : "like",
        source: "discover",
      });
      setStatusBanner(
        choice === "some" && specificValue
          ? `Saved "${specificValue}" from ${card.title} to your Style DNA.`
          : `Saved ${choice === "dislike" ? "No" : "Yes"} for "${card.title}" to your Style DNA.`
      );
    } catch {
      setSaveError("Could not save that reaction right now. Please try again.");
    }

    const nextIdx = lookIndex + 1;
    setLookIndex(nextIdx);
    if (nextIdx >= totalLooks) {
      try {
        await persistStyleProfile({ preferredStyles: nextStyles });
      } catch {
        // Non-blocking: signal was already saved
      }
      markCompletedAndAdvance(1, 2);
    }
  }

  function handleDragEnd(
    card: InspirationCard,
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (info.offset.x > 85) {
      void handleLookVote(card, "like");
    } else if (info.offset.x < -85) {
      void handleLookVote(card, "dislike");
    }
  }

  async function handleSaveColors() {
    setSavingStep(true);
    setSaveError(null);
    try {
      await persistStyleProfile({ preferredColors: selectedColors });
      if (selectedColors.length > 0) {
        await styleService.recordSignal({
          preferenceType: "color",
          preferenceValue: selectedColors.join(", "),
          sentiment: "like",
          source: "discover",
        });
      }
      setStatusBanner(
        `Saved ${selectedColors.length} preferred colour${selectedColors.length === 1 ? "" : "s"} to your Style DNA.`
      );
      markCompletedAndAdvance(2, 3);
    } catch {
      setSaveError("Could not save your colour palette right now.");
    } finally {
      setSavingStep(false);
    }
  }

  async function handleSaveFits() {
    setSavingStep(true);
    setSaveError(null);
    try {
      await persistStyleProfile({
        preferredFits: selectedFits,
        dislikedStyles,
      });
      if (selectedFits.length > 0) {
        await styleService.recordSignal({
          preferenceType: "fit",
          preferenceValue: selectedFits.join(", "),
          sentiment: "like",
          source: "discover",
        });
      }
      setStatusBanner("Saved your fit and avoidance preferences to Style DNA.");
      markCompletedAndAdvance(3, 4);
    } catch {
      setSaveError("Could not save your fit preferences right now.");
    } finally {
      setSavingStep(false);
    }
  }

  async function handleSaveStylesAndComfort() {
    setSavingStep(true);
    setSaveError(null);
    try {
      await persistStyleProfile({
        preferredStyles: selectedStyles,
        comfortPreferences: selectedComfort,
      });
      if (selectedStyles.length > 0) {
        await styleService.recordSignal({
          preferenceType: "style",
          preferenceValue: selectedStyles.join(", "),
          sentiment: "like",
          source: "discover",
        });
      }
      if (selectedComfort.length > 0) {
        await styleService.recordSignal({
          preferenceType: "constraint",
          preferenceValue: selectedComfort.join(", "),
          sentiment: "like",
          source: "discover",
        });
      }
      setStatusBanner("Saved your style aesthetics and comfort priorities.");
      markCompletedAndAdvance(4, 5);
    } catch {
      setSaveError("Could not save your style and comfort preferences right now.");
    } finally {
      setSavingStep(false);
    }
  }

  async function handleSaveCapsule() {
    setSavingStep(true);
    setSaveError(null);
    try {
      const chosenStaples = CORE_CAPSULE_STAPLES.filter((s) =>
        selectedCapsules.includes(s.id)
      );
      await Promise.all(
        chosenStaples.map((staple) =>
          styleService.recordSignal({
            preferenceType: "inspiration",
            preferenceValue: staple.preferenceValue,
            sentiment: "like",
            source: "discover",
          })
        )
      );
      setStatusBanner(
        `Saved ${chosenStaples.length} core capsule item${chosenStaples.length === 1 ? "" : "s"} to your Style DNA.`
      );
      markCompletedAndAdvance(5, 6);
    } catch {
      setSaveError("Could not save your core capsule items right now.");
    } finally {
      setSavingStep(false);
    }
  }

  function handleBack() {
    setSaveError(null);
    if (step > 1) {
      setStep((prev) => (prev - 1) as QuizStep);
    }
  }

  function handleSkip() {
    setSaveError(null);
    if (step < 6) {
      setStep((prev) => (prev + 1) as QuizStep);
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
  const meta = STEP_META[step];

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Discover Style Inspiration"
        description="Answer each short section to train your personal Style DNA — the next section unlocks as you go, and every response is saved directly to your profile."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">View Style DNA</Link>
          </Button>
        }
      />

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}
      {loading ? <LoadingCardGrid count={2} /> : null}

      {!loading && !error ? (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* =================================================================
              LEFT (7 cols): PROGRESSIVE 6-SECTION STYLO QUIZ
              Displays ONE active section at a time; unlocks the next when answered
             ================================================================= */}
          <section
            aria-label={`Stylo Quiz Step ${step}: ${meta.label}`}
            className="flex flex-col border border-[#e5e2dc] bg-white lg:col-span-7"
          >
            {/* Top Quiz Header Bar */}
            <div className="flex items-center justify-between border-b border-[#eceae6] px-5 py-3.5 sm:px-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex cursor-pointer items-center gap-2 font-editorial text-base text-[#171615] transition-opacity hover:opacity-75"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#5a5651]" aria-hidden="true" />
                  Stylo Quiz
                </button>
              ) : (
                <span className="font-editorial text-base text-[#171615]">
                  Stylo Quiz
                </span>
              )}

              <span className="text-[11px] text-[#76726d]">
                {completedSteps.length}/5 sections answered
              </span>
            </div>

            {/* Step Pill + Section Title + Skip + Segmented 6-Step Progress Bar */}
            <div className="space-y-3 px-5 pt-4 sm:px-6">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center rounded-full border border-[#171615] px-2.5 py-0.5 text-[10px] font-semibold tracking-tight text-[#171615]">
                    {step}/6
                  </span>
                  <span className="font-semibold uppercase tracking-[0.16em] text-[#171615]">
                    {meta.label}
                  </span>
                </div>

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="cursor-pointer text-[#76726d] transition-colors hover:text-[#171615]"
                  >
                    Skip for now
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setLookIndex(0);
                      setStep(1);
                    }}
                    className="cursor-pointer text-[#76726d] transition-colors hover:text-[#171615]"
                  >
                    Restart quiz
                  </button>
                )}
              </div>

              <SegmentedProgress step={step} total={6} />
            </div>

            {/* Active Section Body */}
            <div className="px-5 pb-6 pt-6 sm:px-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={reduced ? undefined : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="font-editorial text-2xl leading-snug text-[#171615] sm:text-[1.75rem]">
                      {meta.heading}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#76726d] sm:text-sm">
                      {meta.subtitle}
                    </p>
                  </div>

                  {saveError ? (
                    <Alert variant="destructive" className="text-xs">
                      {saveError}
                    </Alert>
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 1: MY STYLE — Swipe / React Look Deck
                     --------------------------------------------------------- */}
                  {step === 1 ? (
                    activeLook ? (
                      <div className="mx-auto max-w-sm space-y-4">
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
                                    transition: { duration: 0.2 },
                                  }
                            }
                            transition={{ duration: 0.22 }}
                            className="relative aspect-[4/5] w-full cursor-grab overflow-hidden bg-[#eae9e6] active:cursor-grabbing"
                          >
                            <Image
                              src={getLookImage(activeLook)}
                              alt={activeLook.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 384px"
                              className="pointer-events-none object-contain object-center p-4"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171615]/78 via-[#171615]/34 to-transparent px-4 pb-4 pt-12 text-white">
                              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/80">
                                {STYLE_TAG_LABELS[activeLook.style]} ·{" "}
                                {activeLook.culturalContext.replaceAll("_", "-")}
                              </p>
                              <p className="mt-0.5 font-editorial text-xl leading-snug">
                                {activeLook.title}
                              </p>
                              <p className="mt-1 line-clamp-2 text-xs text-white/80">
                                {activeLook.description}
                              </p>
                            </div>
                          </motion.div>
                        </AnimatePresence>

                        {showSomePicker ? (
                          <div className="border border-[#e5e2dc] bg-[#faf9f7] p-3.5">
                            <p className="text-xs font-medium text-[#171615]">
                              Pick what you like about this look:
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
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
                                    void handleLookVote(activeLook, "some", tag)
                                  }
                                  className="cursor-pointer border border-[#d6d1ca] bg-white px-3 py-1 text-xs capitalize text-[#171615] transition-colors hover:border-[#171615] hover:bg-[#171615] hover:text-white"
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        <p className="text-center text-xs tabular-nums text-[#76726d]">
                          {lookIndex + 1}/{totalLooks}
                        </p>

                        {/* 4 Signature Circular Action Buttons */}
                        <div className="grid grid-cols-4 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowSomePicker(false);
                              setLookIndex((prev) => Math.max(0, prev - 1));
                            }}
                            disabled={lookIndex === 0}
                            className="group flex cursor-pointer flex-col items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#5e5a54] shadow-2xs transition-colors group-hover:border-[#171615] group-hover:text-[#171615]">
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="text-[11px] text-[#6d6963]">
                              Previous
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void handleLookVote(activeLook, "dislike")
                            }
                            className="group flex cursor-pointer flex-col items-center gap-1.5"
                          >
                            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#c84b31] shadow-2xs transition-colors group-hover:border-[#c84b31] group-hover:bg-[#fdf2ef]">
                              <X
                                className="h-4 w-4 stroke-[2.2]"
                                aria-hidden="true"
                              />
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
                                "flex h-12 w-12 items-center justify-center rounded-full border bg-white text-sm font-semibold shadow-2xs transition-colors",
                                showSomePicker
                                  ? "border-[#171615] bg-[#171615] text-white"
                                  : "border-[#e3dfd9] text-[#4c4843] group-hover:border-[#171615]"
                              )}
                            >
                              ?
                            </span>
                            <span className="text-[11px] text-[#6d6963]">
                              Some
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void handleLookVote(activeLook, "like")
                            }
                            className="group flex cursor-pointer flex-col items-center gap-1.5"
                          >
                            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e3dfd9] bg-white text-[#2e7d4a] shadow-2xs transition-colors group-hover:border-[#2e7d4a] group-hover:bg-[#eff8f2]">
                              <Check
                                className="h-4 w-4 stroke-[2.4]"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="text-[11px] text-[#6d6963]">
                              Yes
                            </span>
                          </button>
                        </div>

                        {ratedLookCount > 0 ? (
                          <div className="flex justify-end border-t border-[#eceae6] pt-4">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => markCompletedAndAdvance(1, 2)}
                            >
                              Continue to Colour Palette
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="border border-dashed border-[#ded9d1] bg-[#faf9f7] p-6 text-center">
                        <p className="text-sm font-medium text-[#171615]">
                          You have reacted to all looks in this set.
                        </p>
                        <div className="mt-4 flex justify-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setLookIndex(0)}
                          >
                            Review looks
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => markCompletedAndAdvance(1, 2)}
                          >
                            Next: Colour Palette
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </div>
                    )
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 2: COLOUR PALETTE
                     --------------------------------------------------------- */}
                  {step === 2 ? (
                    <div className="space-y-5">
                      <p className="text-xs font-semibold text-[#171615]">
                        Selected: {selectedColors.length}/
                        {COLOR_PALETTE_OPTIONS.length}
                      </p>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {COLOR_PALETTE_OPTIONS.map((colorKey) => {
                          const swatch = COLOR_SWATCH_META[colorKey];
                          const isSelected = selectedColors.includes(colorKey);
                          return (
                            <button
                              key={colorKey}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                toggleValue(colorKey, setSelectedColors)
                              }
                              className={cn(
                                "group relative flex cursor-pointer items-center gap-3 p-3.5 text-left transition-all",
                                isSelected
                                  ? "border-[1.5px] border-[#171615] bg-white"
                                  : "border border-[#eceae6] bg-[#faf9f7] hover:border-[#c9c3ba]"
                              )}
                            >
                              <span
                                className="h-8 w-8 shrink-0 border border-black/10"
                                style={{ backgroundColor: swatch.hex }}
                                aria-hidden="true"
                              />
                              <span className="text-xs font-medium text-[#171615]">
                                {swatch.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "ml-auto inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all",
                                  isSelected
                                    ? "bg-[#171615] text-white"
                                    : "border border-[#d5d0c9] bg-white text-transparent"
                                )}
                              >
                                <Check className="h-3 w-3 stroke-[2.5]" />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-4">
                        <p className="text-xs text-[#76726d]">
                          {selectedColors.length === 0
                            ? "Select at least one colour to continue, or skip."
                            : "Saved directly to your Style DNA."}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingStep || selectedColors.length === 0}
                          onClick={() => void handleSaveColors()}
                        >
                          {savingStep ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : null}
                          Save &amp; Continue
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 3: FIT & SILHOUETTE (+ Optional Dislikes)
                     --------------------------------------------------------- */}
                  {step === 3 ? (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-[#171615]">
                          Preferred fits ({selectedFits.length}/
                          {FIT_OPTIONS.length})
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {FIT_OPTIONS.map((fit) => {
                            const isSelected = selectedFits.includes(fit);
                            return (
                              <button
                                key={fit}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  toggleValue(fit, setSelectedFits)
                                }
                                className={cn(
                                  "relative flex cursor-pointer flex-col p-4 text-left transition-all",
                                  isSelected
                                    ? "border-[1.5px] border-[#171615] bg-white"
                                    : "border border-[#eceae6] bg-[#faf9f7] hover:border-[#c9c3ba]"
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-medium capitalize text-[#171615]">
                                    {fit}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "inline-flex h-5 w-5 items-center justify-center rounded-full",
                                      isSelected
                                        ? "bg-[#171615] text-white"
                                        : "border border-[#d5d0c9] bg-white text-transparent"
                                    )}
                                  >
                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                  </span>
                                </div>
                                <p className="mt-1.5 text-xs leading-relaxed text-[#76726d]">
                                  {FIT_DESCRIPTIONS[fit]}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2.5 border-t border-[#eceae6] pt-4">
                        <p className="text-xs font-semibold text-[#171615]">
                          Any styles you prefer to avoid? (optional)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {STYLE_TAGS.map((tag) => {
                            const isDisliked = dislikedStyles.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                aria-pressed={isDisliked}
                                onClick={() =>
                                  toggleValue(tag, setDislikedStyles)
                                }
                                className={cn(
                                  "cursor-pointer border px-3 py-1.5 text-xs transition-colors",
                                  isDisliked
                                    ? "border-[#b42318] bg-[#fdf0ee] font-medium text-[#8a1f17]"
                                    : "border-[#e5e2dc] bg-white text-[#5d5954] hover:border-[#171615]"
                                )}
                              >
                                {STYLE_TAG_LABELS[tag]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-4">
                        <p className="text-xs text-[#76726d]">
                          {selectedFits.length === 0
                            ? "Pick at least one preferred fit to continue, or skip."
                            : "Used to keep recommendations comfortable."}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingStep || selectedFits.length === 0}
                          onClick={() => void handleSaveFits()}
                        >
                          {savingStep ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : null}
                          Save &amp; Continue
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 4: STYLE & COMFORT (Western, Indian & Indo-Western)
                     --------------------------------------------------------- */}
                  {step === 4 ? (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-[#171615]">
                          Your style aesthetics ({selectedStyles.length}/
                          {STYLE_TAGS.length})
                        </p>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                          {STYLE_TAGS.map((tag) => {
                            const isSelected = selectedStyles.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  toggleValue(tag, setSelectedStyles)
                                }
                                className={cn(
                                  "flex cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-medium transition-all",
                                  isSelected
                                    ? "border-[1.5px] border-[#171615] bg-white text-[#171615]"
                                    : "border border-[#eceae6] bg-[#faf9f7] text-[#4c4843] hover:border-[#c9c3ba]"
                                )}
                              >
                                <span>{STYLE_TAG_LABELS[tag]}</span>
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                                    isSelected
                                      ? "bg-[#171615] text-white"
                                      : "border border-[#d5d0c9] bg-white text-transparent"
                                  )}
                                >
                                  <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-[#eceae6] pt-4">
                        <p className="text-xs font-semibold text-[#171615]">
                          Everyday comfort priorities ({selectedComfort.length}/
                          {COMFORT_OPTIONS.length})
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {COMFORT_OPTIONS.map((comfort) => {
                            const isSelected = selectedComfort.includes(comfort);
                            return (
                              <button
                                key={comfort}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  toggleValue(comfort, setSelectedComfort)
                                }
                                className={cn(
                                  "flex cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left text-xs transition-all",
                                  isSelected
                                    ? "border-[1.5px] border-[#171615] bg-white font-medium text-[#171615]"
                                    : "border border-[#eceae6] bg-[#faf9f7] text-[#4c4843] hover:border-[#c9c3ba]"
                                )}
                              >
                                <span>{COMFORT_LABELS[comfort]}</span>
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                                    isSelected
                                      ? "bg-[#171615] text-white"
                                      : "border border-[#d5d0c9] bg-white text-transparent"
                                  )}
                                >
                                  <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-4">
                        <p className="text-xs text-[#76726d]">
                          {selectedStyles.length === 0 &&
                          selectedComfort.length === 0
                            ? "Pick at least one style or comfort preference to continue."
                            : "Balances style aesthetics with real-world comfort."}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            savingStep ||
                            (selectedStyles.length === 0 &&
                              selectedComfort.length === 0)
                          }
                          onClick={() => void handleSaveStylesAndComfort()}
                        >
                          {savingStep ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : null}
                          Save &amp; Continue
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 5: CORE CAPSULE — "Do you own any of these items?"
                     --------------------------------------------------------- */}
                  {step === 5 ? (
                    <div className="space-y-5">
                      <p className="text-xs font-semibold text-[#171615]">
                        Selected: {selectedCapsules.length}/
                        {CORE_CAPSULE_STAPLES.length}
                      </p>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {CORE_CAPSULE_STAPLES.map((staple) => {
                          const isSelected = selectedCapsules.includes(
                            staple.id
                          );
                          return (
                            <button
                              key={staple.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                toggleValue(staple.id, setSelectedCapsules)
                              }
                              className={cn(
                                "group relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden p-3.5 transition-all",
                                isSelected
                                  ? "border-[1.5px] border-[#171615] bg-white"
                                  : "border border-[#f0eeea] bg-[#f8f7f5] hover:border-[#cfc9c0]"
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute right-2 top-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full transition-all",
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

                              <span className="mt-1.5 line-clamp-1 text-[10px] font-medium text-[#5c5751]">
                                {staple.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-4">
                        <p className="text-xs text-[#76726d]">
                          {selectedCapsules.length === 0
                            ? "Select any staples you own, or skip to see your summary."
                            : "Logged as real inspiration signals in Style DNA."}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingStep || selectedCapsules.length === 0}
                          onClick={() => void handleSaveCapsule()}
                        >
                          {savingStep ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : null}
                          Save &amp; View Summary
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* ---------------------------------------------------------
                      SECTION 6: STYLE SNAPSHOT — Real Summary of User's Answers
                     --------------------------------------------------------- */}
                  {step === 6 ? (
                    <div className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="border border-[#eceae6] bg-[#faf9f7] p-4">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76726d]">
                              Preferred Styles
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(4)}
                              className="cursor-pointer text-[11px] text-[#171615] underline"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="mt-2 text-sm text-[#171615]">
                            {selectedStyles.length > 0
                              ? selectedStyles
                                  .map(
                                    (s) =>
                                      STYLE_TAG_LABELS[
                                        s as keyof typeof STYLE_TAG_LABELS
                                      ] ?? s.replaceAll("_", " ")
                                  )
                                  .join(", ")
                              : "None selected yet"}
                          </p>
                        </div>

                        <div className="border border-[#eceae6] bg-[#faf9f7] p-4">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76726d]">
                              Colour Palette
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="cursor-pointer text-[11px] text-[#171615] underline"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="mt-2 text-sm capitalize text-[#171615]">
                            {selectedColors.length > 0
                              ? selectedColors
                                  .map((c) => c.replaceAll("_", " "))
                                  .join(", ")
                              : "None selected yet"}
                          </p>
                        </div>

                        <div className="border border-[#eceae6] bg-[#faf9f7] p-4">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76726d]">
                              Fits &amp; Comfort
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(3)}
                              className="cursor-pointer text-[11px] text-[#171615] underline"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="mt-2 text-sm capitalize text-[#171615]">
                            {[
                              ...selectedFits,
                              ...selectedComfort.map((c) =>
                                c.replaceAll("_", " ")
                              ),
                            ].length > 0
                              ? [
                                  ...selectedFits,
                                  ...selectedComfort.map((c) =>
                                    c.replaceAll("_", " ")
                                  ),
                                ].join(", ")
                              : "None selected yet"}
                          </p>
                        </div>

                        <div className="border border-[#eceae6] bg-[#faf9f7] p-4">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76726d]">
                              Core Capsule Staples
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(5)}
                              className="cursor-pointer text-[11px] text-[#171615] underline"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="mt-2 text-sm text-[#171615]">
                            {selectedCapsules.length > 0
                              ? CORE_CAPSULE_STAPLES.filter((s) =>
                                  selectedCapsules.includes(s.id)
                                )
                                  .map((s) => s.label)
                                  .join(", ")
                              : "None selected yet"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 border-t border-[#eceae6] pt-4">
                        <Button asChild size="sm">
                          <Link href="/stylist">
                            Generate Outfits with Style DNA
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href="/style-dna">Open Full Style DNA</Link>
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {statusBanner ? (
                    <p
                      className="text-[11px] text-[#5c5751]"
                      role="status"
                    >
                      {statusBanner}
                    </p>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* =================================================================
              RIGHT (5 cols): ASK STYLO — Live Editorial Sage Chat Panel
             ================================================================= */}
          <section
            aria-label="Ask Stylo"
            className="flex flex-col border border-[#e5e2dc] bg-white lg:col-span-5"
          >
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

            <div
              ref={chatScrollRef}
              className="flex min-h-[420px] flex-1 flex-col justify-between space-y-4 overflow-y-auto px-5 py-5"
            >
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <>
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
                        Ask anything about pairings, colours, or pieces you own.
                        Stylo checks your Digital Wardrobe and Style DNA first
                        and clearly separates general tips from owned items.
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
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Styling an answer from your wardrobe…
                  </div>
                ) : null}

                {chatError ? (
                  <Alert variant="destructive" className="text-xs">
                    {chatError}
                  </Alert>
                ) : null}
              </div>

              {/* Thumbnail strip below sage card */}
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
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>
          </section>
        </div>
      ) : null}
    </FadeIn>
  );
}
