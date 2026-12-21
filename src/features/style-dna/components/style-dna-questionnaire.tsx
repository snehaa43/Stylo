"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { StyleDnaInsightsReport } from "@/features/style-dna/components/style-dna-insights-report";
import {
  STYLE_DNA_QUESTIONS,
  type QuestionnaireFieldKey,
} from "@/features/style-dna/questionnaire-data";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import type {
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
  StyleDnaQuestionnaireResponses,
} from "@/types/domain";
import { cn } from "@/utils/cn";

type PartialResponses = Partial<StyleDnaQuestionnaireResponses>;

interface StyleDnaQuestionnaireProps {
  /**
   * "discover" shows the Style DNA report directly on completion with an option
   * to revisit answers. "onboarding" also routes cleanly into the next step.
   */
  mode?: "discover" | "onboarding";
  onOnboardingComplete?: () => void;
}

const TOTAL_QUESTIONS = STYLE_DNA_QUESTIONS.length;

function isCompleteResponses(
  map: PartialResponses
): map is StyleDnaQuestionnaireResponses {
  return STYLE_DNA_QUESTIONS.every((q) => Boolean(map[q.key]));
}

export function StyleDnaQuestionnaire({
  mode = "discover",
  onOnboardingComplete,
}: StyleDnaQuestionnaireProps) {
  const reduced = useReducedMotion();
  const styleService = getStyleDnaService();

  const { data, loading, error, refetch } = useServiceQuery(
    () => styleService.getStyleDna(),
    []
  );

  const [questionIndex, setQuestionIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [responses, setResponses] = useState<PartialResponses>({});
  const [analysis, setAnalysis] = useState<StyleDnaAiAnalysis | null>(null);
  const [savedPayload, setSavedPayload] =
    useState<StyleDnaQuestionnairePayload | null>(null);
  const [view, setView] = useState<"quiz" | "analyzing" | "result">("quiz");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  // Hydrate previously saved questionnaire responses & AI analysis from Style DNA
  useEffect(() => {
    if (!data || hydratedRef.current) return;
    hydratedRef.current = true;

    const existingPayload = data.profile.questionnaireResponses;
    const existingAnalysis = data.profile.questionnaireAnalysis;

    if (existingPayload) {
      setResponses(existingPayload.responses);
      setSavedPayload(existingPayload);
    }
    if (existingAnalysis) {
      setAnalysis(existingAnalysis);
      if (mode === "discover" && existingPayload) {
        setView("result");
      }
    }
  }, [data, mode]);

  if (loading) return <LoadingCardGrid count={2} />;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={refetch}
      />
    );
  }

  const currentQuestion = STYLE_DNA_QUESTIONS[questionIndex]!;
  const selectedId = responses[currentQuestion.key];
  const answeredCount = STYLE_DNA_QUESTIONS.filter((q) =>
    Boolean(responses[q.key])
  ).length;
  const isLastQuestion = questionIndex === TOTAL_QUESTIONS - 1;

  function selectOption<K extends QuestionnaireFieldKey>(
    key: K,
    optionId: StyleDnaQuestionnaireResponses[K]
  ) {
    setSubmitError(null);
    setResponses((prev) => ({
      ...prev,
      [key]: optionId,
    }));
  }

  function handleBack() {
    if (questionIndex === 0) return;
    setSubmitError(null);
    setDirection(-1);
    setQuestionIndex((prev) => prev - 1);
  }

  function handleNext() {
    if (!selectedId) return;
    setSubmitError(null);
    if (questionIndex < TOTAL_QUESTIONS - 1) {
      setDirection(1);
      setQuestionIndex((prev) => prev + 1);
    }
  }

  function handleJumpToQuestion(targetIndex: number) {
    if (targetIndex < 0 || targetIndex >= TOTAL_QUESTIONS) return;
    // Allow jumping to any already-answered question or the immediate next frontier
    const canVisit =
      targetIndex <= questionIndex ||
      Boolean(responses[STYLE_DNA_QUESTIONS[targetIndex]!.key]) ||
      (targetIndex > 0 &&
        Boolean(responses[STYLE_DNA_QUESTIONS[targetIndex - 1]!.key]));
    if (!canVisit) return;
    setDirection(targetIndex >= questionIndex ? 1 : -1);
    setQuestionIndex(targetIndex);
  }

  async function handleSubmitQuestionnaire() {
    if (!isCompleteResponses(responses)) {
      const firstMissing = STYLE_DNA_QUESTIONS.findIndex(
        (q) => !responses[q.key]
      );
      if (firstMissing >= 0) {
        setQuestionIndex(firstMissing);
      }
      setSubmitError(
        "Please select an option for all 10 questions before generating your Style DNA."
      );
      return;
    }

    const payload: StyleDnaQuestionnairePayload = {
      questionnaireVersion: "1.0",
      responses,
    };

    setSubmitError(null);
    setView("analyzing");

    try {
      const updated = await styleService.submitQuestionnaire(payload);
      setSavedPayload(updated.profile.questionnaireResponses ?? payload);
      setAnalysis(updated.profile.questionnaireAnalysis ?? null);
      setView("result");
      if (mode === "onboarding" && onOnboardingComplete) {
        onOnboardingComplete();
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not analyse your Style DNA right now. Please try again."
      );
      setView("quiz");
    }
  }

  function handleRevisitAnswers() {
    setSubmitError(null);
    setDirection(-1);
    setQuestionIndex(0);
    setView("quiz");
  }

  if (view === "analyzing") {
    return (
      <section
        aria-live="polite"
        className="mx-auto flex min-h-[460px] max-w-3xl flex-col items-center justify-center border border-[#e5e2dc] bg-white px-6 py-16 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center border border-[#171615] bg-[#faf9f7]">
          <Loader2
            className="h-5 w-5 animate-spin text-[#171615]"
            aria-hidden="true"
          />
        </div>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#76726d]">
          Stylo AI Analysis
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[#171615]">
          Curating your personal Style DNA…
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6d6963]">
          Analysing your 10 answers to map your primary aesthetic, secondary
          influences, colour palette, silhouettes, and personalised styling
          formulas.
        </p>
      </section>
    );
  }

  if (view === "result" && analysis) {
    return (
      <StyleDnaInsightsReport
        analysis={analysis}
        responses={savedPayload}
        onEditAnswers={handleRevisitAnswers}
        primaryCtaHref={
          mode === "onboarding" ? "/onboarding/preferences" : "/stylist"
        }
        primaryCtaLabel={
          mode === "onboarding"
            ? "Continue Onboarding"
            : "Open AI Stylist"
        }
      />
    );
  }

  return (
    <section
      aria-label={`Style DNA Questionnaire — Question ${currentQuestion.number} of ${TOTAL_QUESTIONS}`}
      className="mx-auto max-w-4xl border border-[#e5e2dc] bg-white"
    >
      {/* Editorial Top Bar */}
      <div className="flex items-center justify-between border-b border-[#eceae6] px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          {questionIndex > 0 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5a5651] transition-colors hover:text-[#171615]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span className="font-editorial text-base text-[#171615]">
              Style DNA Questionnaire
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium tabular-nums text-[#171615]">
            Question {currentQuestion.number} of {TOTAL_QUESTIONS}
          </span>
          {analysis ? (
            <button
              type="button"
              onClick={() => setView("result")}
              className="cursor-pointer border-l border-[#e5e2dc] pl-3 text-xs font-medium text-[#76726d] transition-colors hover:text-[#171615]"
            >
              View Profile
            </button>
          ) : null}
        </div>
      </div>

      {/* 10-Segment Editorial Progress Bar */}
      <div className="px-5 pt-5 sm:px-8">
        <div className="flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-[#171615] px-2.5 py-0.5 text-[10px] font-semibold tracking-tight text-[#171615]">
              {currentQuestion.number}/{TOTAL_QUESTIONS}
            </span>
            <span className="font-semibold uppercase tracking-[0.16em] text-[#171615]">
              {currentQuestion.category}
            </span>
          </div>
          <span className="text-[11px] tabular-nums text-[#76726d]">
            {answeredCount} of {TOTAL_QUESTIONS} selected
          </span>
        </div>

        <div
          className="mt-3 grid grid-cols-10 gap-1.5"
          role="navigation"
          aria-label="Questionnaire progress"
        >
          {STYLE_DNA_QUESTIONS.map((q, idx) => {
            const isCurrent = idx === questionIndex;
            const isAnswered = Boolean(responses[q.key]);
            const canClick =
              idx <= questionIndex ||
              isAnswered ||
              (idx > 0 && Boolean(responses[STYLE_DNA_QUESTIONS[idx - 1]!.key]));
            return (
              <button
                key={q.key}
                type="button"
                disabled={!canClick}
                onClick={() => handleJumpToQuestion(idx)}
                aria-label={`Go to Question ${q.number}: ${q.category}`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "h-[3px] w-full transition-colors duration-200",
                  canClick ? "cursor-pointer" : "cursor-default",
                  isCurrent
                    ? "bg-[#171615]"
                    : isAnswered
                      ? "bg-[#6b5a4e]"
                      : "bg-[#e5e2dc]"
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Single Question Screen */}
      <div className="px-5 pb-7 pt-6 sm:px-8 sm:pb-8">
        {submitError ? (
          <Alert variant="destructive" className="mb-5 text-xs">
            {submitError}
          </Alert>
        ) : null}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentQuestion.key}
            initial={
              reduced
                ? undefined
                : { opacity: 0, x: direction * 20 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduced
                ? undefined
                : { opacity: 0, x: direction * -20 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* Question Heading */}
            <div className="max-w-2xl space-y-2">
              <h2 className="font-editorial text-2xl leading-snug text-[#171615] sm:text-[2rem] sm:leading-[1.18]">
                {currentQuestion.question}
              </h2>
              <p className="text-xs text-[#76726d] sm:text-sm">
                Select one option that feels closest to you. You can revisit and
                change any answer anytime.
              </p>
            </div>

            {/* 4 Editorial Option Cards (2x2 Grid) */}
            <div
              role="radiogroup"
              aria-label={currentQuestion.question}
              className="grid gap-4 sm:grid-cols-2"
            >
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      selectOption(
                        currentQuestion.key,
                        opt.id as StyleDnaQuestionnaireResponses[typeof currentQuestion.key]
                      )
                    }
                    className={cn(
                      "group relative flex cursor-pointer items-stretch overflow-hidden text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615]",
                      isSelected
                        ? "border-[1.5px] border-[#171615] bg-white shadow-[0_12px_28px_-18px_rgba(23,22,21,0.4)]"
                        : "border border-[#e7e4de] bg-[#faf9f7] hover:border-[#b9b2a8] hover:bg-white"
                    )}
                  >
                    {/* Left Editorial Visual */}
                    <div className="relative w-28 shrink-0 overflow-hidden bg-[#f4f1ec] sm:w-32">
                      <Image
                        src={opt.imageUrl}
                        alt={opt.title}
                        fill
                        sizes="136px"
                        className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>

                    {/* Right Copy & Clear Selection Indicator */}
                    <div className="flex flex-1 flex-col justify-between p-4 pr-10">
                      <div>
                        <p
                          className={cn(
                            "font-editorial text-lg leading-snug",
                            isSelected ? "text-[#171615]" : "text-[#2c2824]"
                          )}
                        >
                          {opt.title}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6b655e]">
                          {opt.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 bg-[#171615] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                            Selected
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[#9b948b] transition-colors group-hover:text-[#5c5751]">
                            Choose option
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Top-Right Checkmark Circle */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute right-3.5 top-3.5 inline-flex h-5 w-5 items-center justify-center rounded-full transition-all",
                        isSelected
                          ? "bg-[#171615] text-white"
                          : "border border-[#d5d0c9] bg-white text-transparent group-hover:border-[#8f8980]"
                      )}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Navigation Bar */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae6] pt-5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={questionIndex === 0}
            onClick={handleBack}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </Button>

          {!isLastQuestion ? (
            <Button
              type="button"
              size="sm"
              disabled={!selectedId}
              onClick={handleNext}
            >
              Next Question
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={!isCompleteResponses(responses)}
              onClick={() => void handleSubmitQuestionnaire()}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Generate My Style DNA
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
