"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Loader2,
  Send,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getChatService } from "@/features/chat/services/chatService";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import type { ChatMessage, StyleProfile } from "@/types/domain";
import { cn } from "@/utils/cn";

type QuestionKey =
  | "aesthetic"
  | "personalStyle"
  | "expression"
  | "timelessVsTrends"
  | "adventure";

interface QuizOption {
  value: string;
  label: string;
  imageUrl: string;
  mappedStyleTag?: string;
}

interface QuizSection {
  key: QuestionKey;
  stepNumber: number;
  tag: string;
  question: string;
  helper: string;
  multiSelect: boolean;
  signalPrefix: string;
  options: QuizOption[];
}

const QUIZ_SECTIONS: QuizSection[] = [
  {
    key: "aesthetic",
    stepNumber: 1,
    tag: "AESTHETIC",
    question: "Which aesthetic attracts you the most?",
    helper: "Select one or more aesthetics that naturally catch your eye.",
    multiSelect: true,
    signalPrefix: "Aesthetic:",
    options: [
      {
        value: "Minimalist",
        label: "Minimalist",
        imageUrl: "/images/discover/minimalist.svg",
        mappedStyleTag: "minimal",
      },
      {
        value: "Old Money",
        label: "Old Money",
        imageUrl: "/images/discover/old-money.svg",
        mappedStyleTag: "classic",
      },
      {
        value: "Streetwear",
        label: "Streetwear",
        imageUrl: "/images/discover/streetwear.svg",
        mappedStyleTag: "streetwear",
      },
      {
        value: "Casual",
        label: "Casual",
        imageUrl: "/images/discover/casual.svg",
        mappedStyleTag: "smart_casual",
      },
      {
        value: "Chic",
        label: "Chic",
        imageUrl: "/images/discover/chic.svg",
        mappedStyleTag: "monochrome",
      },
      {
        value: "Bohemian",
        label: "Bohemian",
        imageUrl: "/images/discover/bohemian.svg",
        mappedStyleTag: "boho",
      },
      {
        value: "Vintage",
        label: "Vintage",
        imageUrl: "/images/discover/vintage.svg",
        mappedStyleTag: "classic",
      },
      {
        value: "Sporty",
        label: "Sporty",
        imageUrl: "/images/discover/sporty.svg",
        mappedStyleTag: "athleisure",
      },
    ],
  },
  {
    key: "personalStyle",
    stepNumber: 2,
    tag: "PERSONAL STYLE",
    question: "How would you describe your personal style?",
    helper: "Pick the words that best match how you love to dress day to day.",
    multiSelect: true,
    signalPrefix: "Personal style:",
    options: [
      {
        value: "Simple",
        label: "Simple",
        imageUrl: "/images/discover/simple.svg",
        mappedStyleTag: "minimal",
      },
      {
        value: "Elegant",
        label: "Elegant",
        imageUrl: "/images/discover/elegant.svg",
        mappedStyleTag: "classic",
      },
      {
        value: "Bold",
        label: "Bold",
        imageUrl: "/images/discover/bold.svg",
      },
      {
        value: "Trendy",
        label: "Trendy",
        imageUrl: "/images/discover/trendy.svg",
        mappedStyleTag: "streetwear",
      },
      {
        value: "Experimental",
        label: "Experimental",
        imageUrl: "/images/discover/experimental.svg",
        mappedStyleTag: "indo_western",
      },
      {
        value: "Comfortable",
        label: "Comfortable",
        imageUrl: "/images/discover/comfortable.svg",
        mappedStyleTag: "smart_casual",
      },
    ],
  },
  {
    key: "expression",
    stepNumber: 3,
    tag: "EXPRESSION",
    question: "What do you want your outfits to communicate?",
    helper: "Choose the impression you want your everyday looks to carry.",
    multiSelect: true,
    signalPrefix: "Communicate:",
    options: [
      {
        value: "Confidence",
        label: "Confidence",
        imageUrl: "/images/discover/confidence.svg",
      },
      {
        value: "Elegance",
        label: "Elegance",
        imageUrl: "/images/discover/elegance.svg",
      },
      {
        value: "Creativity",
        label: "Creativity",
        imageUrl: "/images/discover/creativity.svg",
      },
      {
        value: "Sophistication",
        label: "Sophistication",
        imageUrl: "/images/discover/sophistication.svg",
      },
      {
        value: "Relaxed personality",
        label: "Relaxed personality",
        imageUrl: "/images/discover/relaxed-personality.svg",
      },
    ],
  },
  {
    key: "timelessVsTrends",
    stepNumber: 4,
    tag: "TIMELESS VS TRENDS",
    question: "Do you prefer timeless fashion or following trends?",
    helper: "Select the option closest to how you build your wardrobe.",
    multiSelect: false,
    signalPrefix: "Fashion outlook:",
    options: [
      {
        value: "Timeless",
        label: "Timeless",
        imageUrl: "/images/discover/timeless.svg",
      },
      {
        value: "Mostly timeless",
        label: "Mostly timeless",
        imageUrl: "/images/discover/mostly-timeless.svg",
      },
      {
        value: "Mix of both",
        label: "Mix of both",
        imageUrl: "/images/discover/mix-of-both.svg",
      },
      {
        value: "Trend-driven",
        label: "Trend-driven",
        imageUrl: "/images/discover/trend-driven.svg",
      },
    ],
  },
  {
    key: "adventure",
    stepNumber: 5,
    tag: "FASHION ADVENTURE",
    question: "How adventurous are you with fashion?",
    helper: "This helps Stylo calibrate how classic or experimental outfit ideas feel.",
    multiSelect: false,
    signalPrefix: "Adventure level:",
    options: [
      {
        value: "Play it safe",
        label: "Play it safe",
        imageUrl: "/images/discover/play-it-safe.svg",
      },
      {
        value: "Occasionally experiment",
        label: "Occasionally experiment",
        imageUrl: "/images/discover/occasionally-experiment.svg",
      },
      {
        value: "Love experimenting",
        label: "Love experimenting",
        imageUrl: "/images/discover/love-experimenting.svg",
      },
    ],
  },
];

const QUICK_PROMPTS = [
  "What shoes should I wear with wide-leg jeans?",
  "How can I style an Old Money look from my wardrobe?",
  "Suggest a clean everyday look that feels confident.",
];

const STARTER_STYLE_THUMBS = [
  { label: "Minimalist", imageUrl: "/images/discover/minimalist.svg" },
  { label: "Old Money", imageUrl: "/images/discover/old-money.svg" },
  { label: "Chic", imageUrl: "/images/discover/chic.svg" },
];

type AnswersMap = Record<QuestionKey, string[]>;

const EMPTY_ANSWERS: AnswersMap = {
  aesthetic: [],
  personalStyle: [],
  expression: [],
  timelessVsTrends: [],
  adventure: [],
};

function SegmentedProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      aria-label={`Section ${Math.min(current, total)} of ${total}`}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-[2px] w-full transition-colors duration-300",
            idx < current ? "bg-[#171615]" : "bg-[#e5e2dc]"
          )}
        />
      ))}
    </div>
  );
}

function buildDiscoverSummary(answers: AnswersMap): string | null {
  const parts: string[] = [];
  if (answers.aesthetic.length > 0) {
    parts.push(`Drawn to ${answers.aesthetic.join(", ")} aesthetics`);
  }
  if (answers.personalStyle.length > 0) {
    parts.push(`personal style feels ${answers.personalStyle.join(", ").toLowerCase()}`);
  }
  if (answers.expression.length > 0) {
    parts.push(`aims to communicate ${answers.expression.join(", ").toLowerCase()}`);
  }
  if (answers.timelessVsTrends[0]) {
    parts.push(`prefers ${answers.timelessVsTrends[0].toLowerCase()} fashion`);
  }
  if (answers.adventure[0]) {
    parts.push(`adventure level: ${answers.adventure[0].toLowerCase()}`);
  }
  return parts.length > 0 ? `${parts.join("; ")}.` : null;
}

export default function DiscoverPage() {
  const reduced = useReducedMotion();
  const styleService = getStyleDnaService();
  const chatService = getChatService();

  const {
    data: styleDna,
    loading,
    error,
    refetch,
  } = useServiceQuery(() => styleService.getStyleDna(), []);

  // Progressive step index: 0..4 = Questions 1..5, 5 = Completed Summary
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswersMap>(EMPTY_ANSWERS);
  const [answeredSections, setAnsweredSections] = useState<QuestionKey[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  // Ask Stylo side panel state
  const [chatSessionId, setChatSessionId] = useState<string | undefined>(
    undefined
  );
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Hydrate any real prior Discover quiz answers stored in Style DNA signals
  useEffect(() => {
    if (!styleDna || hydratedRef.current) return;
    hydratedRef.current = true;

    const nextAnswers: AnswersMap = {
      aesthetic: [],
      personalStyle: [],
      expression: [],
      timelessVsTrends: [],
      adventure: [],
    };
    const nextAnswered: QuestionKey[] = [];

    // Signals are newest-first; grab the latest saved answer for each section prefix
    for (const section of QUIZ_SECTIONS) {
      const match = styleDna.signals.find(
        (s) =>
          s.source === "discover" &&
          s.preferenceValue.startsWith(section.signalPrefix)
      );
      if (match) {
        const raw = match.preferenceValue
          .slice(section.signalPrefix.length)
          .trim();
        const validValues = new Set(section.options.map((o) => o.value));
        const parsed = raw
          .split(",")
          .map((v) => v.trim())
          .filter((v) => validValues.has(v));
        if (parsed.length > 0) {
          nextAnswers[section.key] = section.multiSelect
            ? parsed
            : parsed.slice(0, 1);
          nextAnswered.push(section.key);
        }
      }
    }

    setAnswers(nextAnswers);
    setAnsweredSections(nextAnswered);
  }, [styleDna]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, chatSending]);

  const totalQuestions = QUIZ_SECTIONS.length;
  const activeSection =
    stepIndex < totalQuestions ? QUIZ_SECTIONS[stepIndex] : null;
  const currentSelection = activeSection ? answers[activeSection.key] : [];

  function handleOptionToggle(section: QuizSection, value: string) {
    setSaveError(null);
    setAnswers((prev) => {
      const existing = prev[section.key];
      if (!section.multiSelect) {
        return {
          ...prev,
          [section.key]: existing.includes(value) ? [] : [value],
        };
      }
      return {
        ...prev,
        [section.key]: existing.includes(value)
          ? existing.filter((v) => v !== value)
          : [...existing, value],
      };
    });
  }

  async function persistSectionAnswer(
    section: QuizSection,
    selectedValues: string[]
  ) {
    const profile: StyleProfile | undefined = styleDna?.profile;

    // 1. Save real timestamped preference signal for this section
    await styleService.recordSignal({
      preferenceType:
        section.key === "aesthetic" || section.key === "personalStyle"
          ? "style"
          : "inspiration",
      preferenceValue: `${section.signalPrefix} ${selectedValues.join(", ")}`,
      sentiment: "like",
      source: "discover",
    });

    // 2. Sync mapped style tags & generated summary into Style DNA profile
    const mappedTags = new Set<string>(profile?.preferredStyles ?? []);
    for (const sec of QUIZ_SECTIONS) {
      const vals = sec.key === section.key ? selectedValues : answers[sec.key];
      for (const val of vals) {
        const opt = sec.options.find((o) => o.value === val);
        if (opt?.mappedStyleTag) mappedTags.add(opt.mappedStyleTag);
      }
    }

    const updatedAnswers: AnswersMap = {
      ...answers,
      [section.key]: selectedValues,
    };

    const comfortSet = new Set<string>(profile?.comfortPreferences ?? []);
    if (updatedAnswers.personalStyle.includes("Comfortable")) {
      comfortSet.add("breathable_fabrics");
    }

    await styleService.saveStyleDna({
      preferredStyles: Array.from(mappedTags).slice(0, 20),
      preferredColors: profile?.preferredColors ?? [],
      preferredFits: profile?.preferredFits ?? [],
      dislikedStyles: profile?.dislikedStyles ?? [],
      comfortPreferences: Array.from(comfortSet).slice(0, 12),
      summary: buildDiscoverSummary(updatedAnswers) ?? profile?.summary ?? null,
    });
  }

  async function handleSaveAndContinue() {
    if (!activeSection || currentSelection.length === 0) return;

    setSaving(true);
    setSaveError(null);
    try {
      await persistSectionAnswer(activeSection, currentSelection);
      setAnsweredSections((prev) =>
        prev.includes(activeSection.key) ? prev : [...prev, activeSection.key]
      );
      setStatusMessage(
        `Saved "${currentSelection.join(", ")}" for ${activeSection.tag.toLowerCase()}.`
      );
      setStepIndex((prev) => prev + 1);
    } catch {
      setSaveError("Could not save your answer right now. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleBack() {
    setSaveError(null);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }

  function handleSkip() {
    setSaveError(null);
    setStepIndex((prev) => Math.min(totalQuestions, prev + 1));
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
        description="Answer each style section one by one to shape your Style DNA. Once you answer a section, the next section opens automatically."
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
              LEFT (8 cols): PROGRESSIVE 5-QUESTION VISUAL STYLE QUIZ
              Shows ONLY the active section; displays the next when answered
             ================================================================= */}
          <section
            aria-label={
              activeSection
                ? `Question ${activeSection.stepNumber}: ${activeSection.question}`
                : "Discover Quiz Summary"
            }
            className="flex flex-col border border-[#e5e2dc] bg-white lg:col-span-8"
          >
            {/* Top Quiz Header Bar */}
            <div className="flex items-center justify-between border-b border-[#eceae6] px-5 py-3.5 sm:px-6">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex cursor-pointer items-center gap-2 font-editorial text-base text-[#171615] transition-opacity hover:opacity-75"
                >
                  <ArrowLeft
                    className="h-3.5 w-3.5 text-[#5a5651]"
                    aria-hidden="true"
                  />
                  Stylo Quiz
                </button>
              ) : (
                <span className="font-editorial text-base text-[#171615]">
                  Stylo Quiz
                </span>
              )}

              <span className="text-[11px] text-[#76726d]">
                {answeredSections.length}/{totalQuestions} answered
              </span>
            </div>

            {/* Step Pill + Section Name + Skip + Segmented 5-Step Progress Bar */}
            <div className="space-y-3 px-5 pt-4 sm:px-6">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center rounded-full border border-[#171615] px-2.5 py-0.5 text-[10px] font-semibold tracking-tight text-[#171615]">
                    {Math.min(stepIndex + 1, totalQuestions)}/{totalQuestions}
                  </span>
                  <span className="font-semibold uppercase tracking-[0.16em] text-[#171615]">
                    {activeSection ? activeSection.tag : "STYLE SUMMARY"}
                  </span>
                </div>

                {activeSection ? (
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
                    onClick={() => setStepIndex(0)}
                    className="cursor-pointer text-[#76726d] transition-colors hover:text-[#171615]"
                  >
                    Edit answers
                  </button>
                )}
              </div>

              <SegmentedProgress
                current={Math.min(stepIndex + 1, totalQuestions)}
                total={totalQuestions}
              />
            </div>

            {/* Active Question Section (or Final Real Summary) */}
            <div className="px-5 pb-6 pt-6 sm:px-6">
              <AnimatePresence mode="wait">
                {activeSection ? (
                  <motion.div
                    key={activeSection.key}
                    initial={reduced ? undefined : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="font-editorial text-2xl leading-snug text-[#171615] sm:text-[1.75rem]">
                        {activeSection.question}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#76726d] sm:text-sm">
                        {activeSection.helper}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#171615]">
                        Selected: {currentSelection.length}/
                        {activeSection.multiSelect
                          ? activeSection.options.length
                          : 1}
                      </span>
                      <span className="text-[11px] text-[#76726d]">
                        {activeSection.multiSelect
                          ? "Choose one or more"
                          : "Choose one"}
                      </span>
                    </div>

                    {saveError ? (
                      <Alert variant="destructive" className="text-xs">
                        {saveError}
                      </Alert>
                    ) : null}

                    {/* Crisp Visual Option Cards with Related Editorial Image */}
                    <div
                      className={cn(
                        "grid gap-3.5",
                        activeSection.options.length === 3
                          ? "grid-cols-1 sm:grid-cols-3"
                          : activeSection.options.length === 4
                            ? "grid-cols-2"
                            : activeSection.options.length <= 6
                              ? "grid-cols-2 sm:grid-cols-3"
                              : "grid-cols-2 sm:grid-cols-4"
                      )}
                    >
                      {activeSection.options.map((opt) => {
                        const isSelected = currentSelection.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              handleOptionToggle(activeSection, opt.value)
                            }
                            className={cn(
                              "group relative flex cursor-pointer flex-col overflow-hidden text-left transition-all",
                              isSelected
                                ? "border-[1.5px] border-[#171615] bg-white shadow-[0_8px_20px_-14px_rgba(23,22,21,0.35)]"
                                : "border border-[#eceae6] bg-[#faf9f7] hover:border-[#bfb9af] hover:bg-white"
                            )}
                          >
                            {/* Top-right circular black checkmark matching Lily Noir reference */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute right-2.5 top-2.5 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full transition-all",
                                isSelected
                                  ? "bg-[#171615] text-white"
                                  : "border border-[#d5d0c9] bg-white/90 text-transparent group-hover:border-[#9e9890]"
                              )}
                            >
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            </span>

                            {/* Related Editorial Fashion Image */}
                            <div className="relative aspect-square w-full overflow-hidden bg-[#f6f4f0]">
                              <Image
                                src={opt.imageUrl}
                                alt={opt.label}
                                fill
                                sizes="(max-width: 640px) 50vw, 210px"
                                className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </div>

                            {/* Clean Option Label */}
                            <div className="border-t border-[#f0eeea] bg-white px-3 py-2.5 text-center">
                              <span
                                className={cn(
                                  "block text-xs font-medium tracking-wide",
                                  isSelected
                                    ? "text-[#171615]"
                                    : "text-[#4a4641] group-hover:text-[#171615]"
                                )}
                              >
                                {opt.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Footer Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-4">
                      <p className="text-xs text-[#76726d]">
                        {currentSelection.length === 0
                          ? "Pick an option above to unlock the next section."
                          : stepIndex < totalQuestions - 1
                            ? `Next: ${QUIZ_SECTIONS[stepIndex + 1]?.question}`
                            : "Final question — save to view your Style Summary."}
                      </p>

                      <Button
                        type="button"
                        size="sm"
                        disabled={saving || currentSelection.length === 0}
                        onClick={() => void handleSaveAndContinue()}
                      >
                        {saving ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : null}
                        {stepIndex < totalQuestions - 1
                          ? "Save & Next Section"
                          : "Save & Finish"}
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  /* -----------------------------------------------------------
                     FINAL SUMMARY (Displayed once Question 5 is answered)
                     Shows strictly the real answers chosen by the user
                    ----------------------------------------------------------- */
                  <motion.div
                    key="summary"
                    initial={reduced ? undefined : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="font-editorial text-2xl leading-snug text-[#171615] sm:text-[1.75rem]">
                        Your Style DNA is updated
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#76726d] sm:text-sm">
                        Every answer below has been saved directly to your Stylo
                        profile and will guide your outfit recommendations.
                      </p>
                    </div>

                    <div className="divide-y divide-[#eceae6] border border-[#eceae6]">
                      {QUIZ_SECTIONS.map((sec, idx) => {
                        const vals = answers[sec.key];
                        const chosenOpts = sec.options.filter((o) =>
                          vals.includes(o.value)
                        );
                        return (
                          <div
                            key={sec.key}
                            className="flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#76726d]">
                                {sec.stepNumber}. {sec.tag}
                              </p>
                              <p className="text-sm font-medium text-[#171615]">
                                {sec.question}
                              </p>
                              {chosenOpts.length > 0 ? (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  {chosenOpts.map((opt) => (
                                    <span
                                      key={opt.value}
                                      className="inline-flex items-center gap-2 border border-[#e5e2dc] bg-[#faf9f7] py-1 pl-1 pr-2.5 text-xs text-[#171615]"
                                    >
                                      <span className="relative h-6 w-6 shrink-0 overflow-hidden bg-[#f2efe9]">
                                        <Image
                                          src={opt.imageUrl}
                                          alt={opt.label}
                                          fill
                                          sizes="24px"
                                          className="object-cover"
                                        />
                                      </span>
                                      {opt.label}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs italic text-[#8a857e]">
                                  Skipped
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setStepIndex(idx)}
                              className="shrink-0 cursor-pointer self-start text-xs font-medium text-[#171615] underline underline-offset-2 hover:opacity-75 sm:self-center"
                            >
                              Edit
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Button asChild size="sm">
                        <Link href="/stylist">
                          Generate Outfits with Your Style
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/style-dna">Open Style DNA</Link>
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {statusMessage ? (
                <p className="mt-4 text-[11px] text-[#5c5751]" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </div>
          </section>

          {/* =================================================================
              RIGHT (4 cols): ASK STYLO — Live Editorial Sage Chat Panel
             ================================================================= */}
          <section
            aria-label="Ask Stylo"
            className="flex flex-col border border-[#e5e2dc] bg-white lg:col-span-4"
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
                        className="max-w-[90%] cursor-pointer bg-[#f3f2ef] px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#262422] transition-colors hover:bg-[#eae8e3]"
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
                        Ask how to build any of these aesthetics from your own
                        wardrobe. Stylo prioritizes pieces you already own and
                        labels general styling tips separately.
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
                        <div className="max-w-[90%] bg-[#f3f2ef] px-3.5 py-2.5 text-xs leading-relaxed text-[#1f1d1b]">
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
                          className="group flex flex-col border border-[#eceae6] bg-[#faf9f7] p-1.5 transition-colors hover:border-[#171615]"
                        >
                          <div className="relative aspect-square w-full">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="100px"
                              className="object-contain object-center mix-blend-multiply"
                            />
                          </div>
                          <span className="mt-1 truncate text-center text-[10px] text-[#55514b]">
                            {item.name}
                          </span>
                        </Link>
                      ))
                    : STARTER_STYLE_THUMBS.map((thumb) => (
                        <div
                          key={thumb.label}
                          className="flex flex-col border border-[#eceae6] bg-[#faf9f7] p-1.5"
                        >
                          <div className="relative aspect-square w-full">
                            <Image
                              src={thumb.imageUrl}
                              alt={thumb.label}
                              fill
                              sizes="100px"
                              className="object-cover object-center"
                            />
                          </div>
                          <span className="mt-1 truncate text-center text-[10px] text-[#6d6963]">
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
