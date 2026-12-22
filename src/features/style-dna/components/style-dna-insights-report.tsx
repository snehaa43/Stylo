"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StyleDnaAiAnalysis } from "@/types/domain";

interface StyleDnaInsightsReportProps {
  analysis: StyleDnaAiAnalysis;
  onEditAnswers?: () => void;
  primaryCtaHref?: string;
  primaryCtaLabel?: string;
}

const SHADE_COLOR_MAP: Record<string, string> = {
  black: "#1d1a18",
  charcoal: "#363432",
  white: "#ffffff",
  ivory: "#faf6ee",
  cream: "#f4ead8",
  beige: "#dfd1bc",
  sand: "#d8c3a5",
  taupe: "#a99884",
  camel: "#c59a6d",
  tan: "#c79e72",
  brown: "#6b3d1e",
  chocolate: "#4a2c1a",
  espresso: "#341e12",
  grey: "#9a9792",
  gray: "#9a9792",
  olive: "#5f6845",
  sage: "#b2c2ab",
  mint: "#c5e0d0",
  rust: "#a84a2a",
  terracotta: "#c66947",
  blush: "#efd0d3",
  pink: "#f0c8cf",
  lavender: "#d4c8e8",
  blue: "#8db4d8",
  cobalt: "#1e40af",
  navy: "#1f324d",
  indigo: "#364b73",
  red: "#b82931",
  maroon: "#6d2431",
  burgundy: "#732030",
  orange: "#e06d2c",
  yellow: "#eab308",
  mustard: "#cfa038",
};

function resolveShadeHex(shade: string): string {
  const lower = shade.toLowerCase();
  for (const [key, hex] of Object.entries(SHADE_COLOR_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return "#cbb89d";
}

/**
 * Single unified editorial Style DNA dossier card revealed on scroll beneath
 * the full-viewport atelier mannequin, harmonised with Stylo's warm champagne,
 * sand, caramel, and espresso-brown palette.
 */
export function StyleDnaInsightsReport({
  analysis,
  onEditAnswers,
  primaryCtaHref = "/stylist",
  primaryCtaLabel = "Explore AI Stylist",
}: StyleDnaInsightsReportProps) {
  const reduced = useReducedMotion();

  return (
    <motion.article
      initial={reduced ? undefined : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="divide-y divide-[#eadcc4] border border-[#e6d5b8] bg-[#fffdf9]"
    >
      {/* 1. Primary Aesthetic, Fashion Personality & Secondary Influences */}
      <div className="bg-[linear-gradient(180deg,#fcf5e6_0%,#fffdf9_58%)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eadcc4] pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a6d56]">
            Personalised Style DNA Profile
          </p>
          <span className="border border-[#e2cea9] bg-[#f6ecd4]/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#5c3a21]">
            {analysis.source === "gemini"
              ? "Analysed by Stylo AI"
              : "Structured Style Analysis"}
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a5a36]">
              Primary Fashion Aesthetic
            </p>
            <h2 className="font-editorial text-3xl leading-tight text-[#5c3317] sm:text-4xl">
              {analysis.primaryAesthetic.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#4f3a2b] sm:text-base">
              {analysis.primaryAesthetic.description}
            </p>
          </div>

          <div className="flex flex-col justify-between border border-[#e6d5b8] bg-[#f8f0df]/75 p-5 lg:col-span-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
                Fashion Personality
              </p>
              <p className="mt-1.5 font-editorial text-xl text-[#3d2314]">
                {analysis.fashionPersonality.archetype}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#624836]">
                {analysis.fashionPersonality.summary}
              </p>
            </div>

            <div className="mt-4 border-t border-[#e5d2b3] pt-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a6d56]">
                Secondary Influences
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analysis.secondaryInfluences.map((inf) => (
                  <span
                    key={inf}
                    className="border border-[#dec9a4] bg-[#fffbf2] px-2.5 py-1 text-[11px] font-medium text-[#4a2b17]"
                  >
                    {inf}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 border-t border-[#eadcc4] pt-4 text-sm leading-relaxed text-[#4a3425]">
          {analysis.overallSummary}
        </p>
      </div>

      {/* 2. Preferred Colour Palette & Clothing Silhouettes */}
      <div className="grid divide-y divide-[#eadcc4] md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="bg-[#fdf8ee]/70 p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
            Preferred Colour Palette
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl text-[#4a2b17]">
            {analysis.preferredColourPalette.paletteName}
          </h3>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {analysis.preferredColourPalette.shades.map((shade) => (
              <span
                key={shade}
                className="inline-flex items-center gap-2 border border-[#e2cea9] bg-white px-2.5 py-1 text-xs font-medium text-[#3d2314]"
              >
                <span
                  className="h-3 w-3 shrink-0 border border-black/15"
                  style={{ backgroundColor: resolveShadeHex(shade) }}
                  aria-hidden="true"
                />
                {shade}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#624836] sm:text-sm">
            {analysis.preferredColourPalette.guidance}
          </p>
        </div>

        <div className="bg-[#fffdf9] p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
            Preferred Clothing Silhouettes
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl text-[#4a2b17]">
            {analysis.preferredSilhouettes.fitFocus}
          </h3>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {analysis.preferredSilhouettes.shapes.map((shape) => (
              <span
                key={shape}
                className="border border-[#e2cea9] bg-[#f8f0df]/75 px-2.5 py-1 text-xs font-medium text-[#3d2314]"
              >
                {shape}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#624836] sm:text-sm">
            {analysis.preferredSilhouettes.guidance}
          </p>
        </div>
      </div>

      {/* 3. Styling Strengths & Preferences */}
      <div className="bg-[#fffdf9] p-6 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
          Styling Strengths &amp; Preferences
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {analysis.stylingStrengths.map((strength, idx) => (
            <li
              key={strength}
              className="flex items-start gap-3 border border-[#eadcc4] bg-[#fbf4e6]/75 p-3.5 text-xs leading-relaxed text-[#3d2314] sm:text-sm"
            >
              <span className="font-mono text-[11px] font-semibold text-[#8a5a36]">
                0{idx + 1}
              </span>
              <span>{strength}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Personalised Outfit Recommendations */}
      <div className="bg-[#fdf8ee]/55 p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
              Personalised Outfit Recommendations
            </p>
            <h3 className="mt-1 font-editorial text-2xl text-[#4a2b17]">
              Tailored styling formulas for your lifestyle
            </h3>
          </div>
          <span className="text-[11px] text-[#7a5c44]">
            Style concepts based strictly on your 10 answers
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {analysis.outfitRecommendations.map((rec) => (
            <div
              key={rec.title}
              className="flex flex-col justify-between border border-[#e6d5b8] bg-white p-4"
            >
              <div>
                <span className="inline-block border border-[#e2cea9] bg-[#f6ecd4]/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5c3a21]">
                  {rec.occasion}
                </span>
                <h4 className="mt-3 font-editorial text-lg leading-snug text-[#4a2b17]">
                  {rec.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#624836]">
                  {rec.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Card Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f6ecd4]/65 px-6 py-5 sm:px-8">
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

        <Button asChild size="sm">
          <Link href={primaryCtaHref}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {primaryCtaLabel}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </motion.article>
  );
}
