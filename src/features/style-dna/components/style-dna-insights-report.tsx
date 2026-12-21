"use client";

import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
} from "@/types/domain";
import { STYLE_DNA_QUESTIONS } from "@/features/style-dna/questionnaire-data";

interface StyleDnaInsightsReportProps {
  analysis: StyleDnaAiAnalysis;
  responses?: StyleDnaQuestionnairePayload | null;
  onEditAnswers?: () => void;
  primaryCtaHref?: string;
  primaryCtaLabel?: string;
}

export function StyleDnaInsightsReport({
  analysis,
  responses,
  onEditAnswers,
  primaryCtaHref = "/stylist",
  primaryCtaLabel = "Explore AI Stylist",
}: StyleDnaInsightsReportProps) {
  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner — Primary Aesthetic & Fashion Personality */}
      <section className="border border-[#e5e2dc] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceae6] pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#76726d]">
            Personalised Style DNA Profile
          </p>
          <span className="border border-[#e5e2dc] bg-[#faf9f7] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#5c5751]">
            {analysis.source === "gemini"
              ? "Analysed by Stylo AI"
              : "Structured Style Analysis"}
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b44a1c]">
              Primary Fashion Aesthetic
            </p>
            <h2 className="font-editorial text-3xl leading-tight text-[#171615] sm:text-4xl">
              {analysis.primaryAesthetic.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#4f4a44] sm:text-base">
              {analysis.primaryAesthetic.description}
            </p>
          </div>

          <div className="flex flex-col justify-between border border-[#eceae6] bg-[#faf9f7] p-5 lg:col-span-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
                Fashion Personality
              </p>
              <p className="mt-1.5 font-editorial text-xl text-[#171615]">
                {analysis.fashionPersonality.archetype}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5c5751]">
                {analysis.fashionPersonality.summary}
              </p>
            </div>

            <div className="mt-4 border-t border-[#e5e2dc] pt-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#76726d]">
                Secondary Influences
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analysis.secondaryInfluences.map((inf) => (
                  <span
                    key={inf}
                    className="border border-[#dcd7cf] bg-white px-2.5 py-1 text-[11px] font-medium text-[#171615]"
                  >
                    {inf}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 border-t border-[#eceae6] pt-4 text-sm leading-relaxed text-[#3a3632]">
          {analysis.overallSummary}
        </p>
      </section>

      {/* Colour Palette & Silhouettes */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#e5e2dc] bg-white p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
            Preferred Colour Palette
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl text-[#171615]">
            {analysis.preferredColourPalette.paletteName}
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {analysis.preferredColourPalette.shades.map((shade) => (
              <span
                key={shade}
                className="border border-[#e2ddd6] bg-[#faf9f7] px-2.5 py-1 text-xs font-medium text-[#2c2824]"
              >
                {shade}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#5c5751] sm:text-sm">
            {analysis.preferredColourPalette.guidance}
          </p>
        </div>

        <div className="border border-[#e5e2dc] bg-white p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
            Preferred Clothing Silhouettes
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl text-[#171615]">
            {analysis.preferredSilhouettes.fitFocus}
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {analysis.preferredSilhouettes.shapes.map((shape) => (
              <span
                key={shape}
                className="border border-[#e2ddd6] bg-[#faf9f7] px-2.5 py-1 text-xs font-medium text-[#2c2824]"
              >
                {shape}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#5c5751] sm:text-sm">
            {analysis.preferredSilhouettes.guidance}
          </p>
        </div>
      </section>

      {/* Styling Strengths & Preferences */}
      <section className="border border-[#e5e2dc] bg-white p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
          Styling Strengths &amp; Preferences
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {analysis.stylingStrengths.map((strength, idx) => (
            <li
              key={strength}
              className="flex items-start gap-3 border border-[#f0eeea] bg-[#faf9f7] p-3.5 text-xs leading-relaxed text-[#2c2824] sm:text-sm"
            >
              <span className="font-mono text-[11px] font-semibold text-[#8a837b]">
                0{idx + 1}
              </span>
              <span>{strength}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Personalised Outfit Recommendations (Concept-level styling formulas) */}
      <section className="border border-[#e5e2dc] bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
              Personalised Outfit Recommendations
            </p>
            <h3 className="mt-1 font-editorial text-2xl text-[#171615]">
              Tailored styling formulas for your lifestyle
            </h3>
          </div>
          <span className="text-[11px] text-[#76726d]">
            Style concepts based strictly on your 10 answers
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {analysis.outfitRecommendations.map((rec) => (
            <div
              key={rec.title}
              className="flex flex-col justify-between border border-[#eceae6] bg-[#faf9f7] p-4"
            >
              <div>
                <span className="inline-block border border-[#e2ddd6] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5c5751]">
                  {rec.occasion}
                </span>
                <h4 className="mt-3 font-editorial text-lg leading-snug text-[#171615]">
                  {rec.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#5c5751]">
                  {rec.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recorded 10-question response key snapshot */}
      {responses ? (
        <section className="border border-[#e5e2dc] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#76726d]">
                Recorded Questionnaire Responses (v{responses.questionnaireVersion})
              </p>
              <p className="mt-1 text-xs text-[#76726d]">
                Stored using unique option IDs so you can revisit and update anytime.
              </p>
            </div>
            {onEditAnswers ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onEditAnswers}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Update responses
              </Button>
            ) : null}
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {STYLE_DNA_QUESTIONS.map((q) => {
              const selectedId = responses.responses[q.key];
              const opt = q.options.find((o) => o.id === selectedId);
              return (
                <div
                  key={q.key}
                  className="border border-[#eceae6] bg-[#faf9f7] px-3 py-2.5"
                >
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#76726d]">
                    Q{q.number} · {q.category}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#171615]">
                    {opt?.title ?? selectedId}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {onEditAnswers ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEditAnswers}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Edit questionnaire answers
          </Button>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">View Full Style DNA</Link>
          </Button>
          <Button asChild size="sm">
            <Link href={primaryCtaHref}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {primaryCtaLabel}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
