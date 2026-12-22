"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STYLE_DNA_QUESTIONS } from "@/features/style-dna/questionnaire-data";
import type {
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
  StyleDnaQuestionnaireResponses,
} from "@/types/domain";
import { cn } from "@/utils/cn";

interface StyleDnaMannequinProps {
  analysis: StyleDnaAiAnalysis;
  responses?: StyleDnaQuestionnairePayload | null;
  onScrollToDetails: () => void;
}

function resolveSwatches(
  colour?: StyleDnaQuestionnaireResponses["colourPreference"]
): string[] {
  switch (colour) {
    case "PASTEL":
      return ["#f2ced3", "#d7cde8", "#c5e0d0", "#faf5ec"];
    case "EARTHY":
      return ["#5a6342", "#b85f3b", "#4a2c1a", "#e3d3bc"];
    case "VIBRANT":
      return ["#c82d32", "#1e40af", "#f97316", "#eab308"];
    case "NEUTRAL":
    default:
      return ["#1d1a18", "#d5cbbd", "#fcfaf6", "#78736d"];
  }
}

function getOptionTitle(
  key: keyof StyleDnaQuestionnaireResponses,
  id?: string
): string | null {
  if (!id) return null;
  const q = STYLE_DNA_QUESTIONS.find((item) => item.key === key);
  return q?.options.find((o) => o.id === id)?.title ?? id;
}

type HighlightZone =
  | "aesthetic"
  | "fit"
  | "outfit"
  | "palette"
  | "priority"
  | "lifestyle"
  | null;

const ZONE_PINS: Record<
  Exclude<HighlightZone, null>,
  { top: string; left: string }
> = {
  aesthetic: { top: "22%", left: "50%" },
  palette: { top: "30%", left: "61%" },
  fit: { top: "45%", left: "41%" },
  priority: { top: "49%", left: "58%" },
  outfit: { top: "64%", left: "44%" },
  lifestyle: { top: "67%", left: "57%" },
};

/**
 * Full-viewport Style DNA mannequin showcase featuring the studio mannequin
 * photograph framed by interactive preference callouts and pins.
 */
export function StyleDnaMannequin({
  analysis,
  responses,
  onScrollToDetails,
}: StyleDnaMannequinProps) {
  const reduced = useReducedMotion();
  const [activeZone, setActiveZone] = useState<HighlightZone>(null);

  const r = responses?.responses;
  const swatches = resolveSwatches(r?.colourPreference);

  const aestheticLabel =
    getOptionTitle("fashionAesthetic", r?.fashionAesthetic) ??
    analysis.primaryAesthetic.title;
  const colourLabel =
    getOptionTitle("colourPreference", r?.colourPreference) ??
    analysis.preferredColourPalette.paletteName;
  const fitLabel =
    getOptionTitle("clothingFit", r?.clothingFit) ??
    analysis.preferredSilhouettes.fitFocus;
  const outfitLabel =
    getOptionTitle("outfitPreference", r?.outfitPreference) ??
    "Curated Silhouette";
  const priorityLabel =
    getOptionTitle("stylingPriority", r?.stylingPriority) ??
    analysis.secondaryInfluences[0] ??
    "Balanced Styling";
  const trendLabel = getOptionTitle("trendApproach", r?.trendApproach);
  const lifestyleLabel =
    getOptionTitle("lifestyle", r?.lifestyle) ?? "Everyday Wardrobe";
  const experimentationLabel = getOptionTitle(
    "experimentationLevel",
    r?.experimentationLevel
  );

  const leftCallouts: {
    zone: Exclude<HighlightZone, null>;
    eyebrow: string;
    value: string;
    sub?: string;
  }[] = [
    {
      zone: "aesthetic",
      eyebrow: "Aesthetic",
      value: aestheticLabel,
      sub: analysis.primaryAesthetic.title,
    },
    {
      zone: "fit",
      eyebrow: "Fit & Silhouette",
      value: `${fitLabel} Fit`,
      sub: analysis.preferredSilhouettes.fitFocus,
    },
    {
      zone: "outfit",
      eyebrow: "Outfit Formula",
      value: outfitLabel,
      sub: experimentationLabel ? `${experimentationLabel} styling` : undefined,
    },
  ];

  const rightCallouts: {
    zone: Exclude<HighlightZone, null>;
    eyebrow: string;
    value: string;
    sub?: string;
    swatches?: string[];
  }[] = [
    {
      zone: "palette",
      eyebrow: "Colour Palette",
      value: colourLabel,
      sub: analysis.preferredColourPalette.paletteName,
      swatches,
    },
    {
      zone: "priority",
      eyebrow: "Priority & Approach",
      value: trendLabel ? `${priorityLabel} · ${trendLabel}` : priorityLabel,
      sub: analysis.fashionPersonality.archetype,
    },
    {
      zone: "lifestyle",
      eyebrow: "Lifestyle Focus",
      value: lifestyleLabel,
      sub: getOptionTitle("primaryGoal", r?.primaryGoal) ?? undefined,
    },
  ];

  return (
    <section
      aria-label="Style DNA Atelier Mannequin"
      className="relative flex min-h-[calc(100vh-7rem)] flex-col justify-between border border-[#e6d5b8] bg-[linear-gradient(180deg,#fffdf9_0%,#fdf9f0_100%)] px-5 py-6 sm:px-8 sm:py-7"
    >
      {/* Clean Top Editorial Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eadcc4] pb-4">
        <div>
          <h1 className="font-editorial text-2xl leading-tight text-[#2b1a10] sm:text-3xl">
            Your Style DNA
          </h1>
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6b3d1e]">
            {analysis.primaryAesthetic.title}
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={responses ? "/discover?edit=1" : "/discover"}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Preferences
          </Link>
        </Button>
      </div>

      {/* Center Full-Height Mannequin Stage with Highlighted Preference Callouts */}
      <div className="relative my-auto grid flex-1 items-center gap-6 py-5 lg:grid-cols-12">
        {/* Left Highlighted Preference Callouts */}
        <div className="order-2 space-y-3 lg:order-1 lg:col-span-4 lg:space-y-9">
          {leftCallouts.map((item) => {
            const highlighted = activeZone === item.zone;
            return (
              <div
                key={item.eyebrow}
                onMouseEnter={() => setActiveZone(item.zone)}
                onMouseLeave={() => setActiveZone(null)}
                className={cn(
                  "group relative flex items-center justify-between border px-4 py-3 transition-all duration-200 lg:justify-end lg:border-0 lg:bg-transparent lg:px-0 lg:py-1 lg:text-right",
                  highlighted
                    ? "border-[#3b2112] bg-[#faf4e8] lg:bg-transparent"
                    : "border-[#eadcc4] bg-white"
                )}
              >
                <div className="space-y-0.5 lg:pr-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
                    {item.eyebrow}
                  </p>
                  <p
                    className={cn(
                      "inline-block bg-[#3b2112] px-2.5 py-0.5 font-editorial text-base text-[#fffaf2] transition-transform duration-200 sm:text-lg",
                      highlighted && "scale-[1.03] bg-[#6b3d1e]"
                    )}
                  >
                    {item.value}
                  </p>
                  {item.sub ? (
                    <p className="text-[11px] text-[#735742]">{item.sub}</p>
                  ) : null}
                </div>

                {/* Desktop Hairline Leader Pin */}
                <span
                  aria-hidden="true"
                  className="hidden items-center lg:inline-flex"
                >
                  <span
                    className={cn(
                      "h-px w-8 transition-colors duration-200 xl:w-12",
                      highlighted ? "bg-[#6b3d1e]" : "bg-[#d8c4a6]"
                    )}
                  />
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full border transition-colors duration-200",
                      highlighted
                        ? "border-[#6b3d1e] bg-[#6b3d1e]"
                        : "border-[#3b2112] bg-[#fffdf9]"
                    )}
                  />
                </span>
              </div>
            );
          })}
        </div>

        {/* Center Full-Height Studio Mannequin Photograph */}
        <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
          <motion.div
            initial={reduced ? undefined : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[460px] w-full max-w-[330px] overflow-hidden border border-[#e6d5b8] bg-[#ebe2d5] shadow-[0_20px_44px_-28px_rgba(59,33,18,0.45)] sm:h-[560px] sm:max-w-[380px] lg:h-[calc(100vh-15.5rem)] lg:min-h-[480px] lg:max-h-[680px]"
          >
            <Image
              src="/images/style-dna-mannequin.jpg"
              alt={`Style DNA mannequin representing ${aestheticLabel} aesthetic, ${colourLabel} palette, and ${fitLabel} fit`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 400px"
              className="object-cover object-center"
            />

            {/* Subtle interactive anchor pins positioned directly over the mannequin */}
            {(Object.keys(ZONE_PINS) as Exclude<HighlightZone, null>[]).map(
              (zone) => {
                const pos = ZONE_PINS[zone];
                const isHighlighted = activeZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    aria-label={`Highlight ${zone} preference`}
                    onMouseEnter={() => setActiveZone(zone)}
                    onMouseLeave={() => setActiveZone(null)}
                    onFocus={() => setActiveZone(zone)}
                    onBlur={() => setActiveZone(null)}
                    style={{ top: pos.top, left: pos.left }}
                    className={cn(
                      "absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border transition-all duration-200",
                      isHighlighted
                        ? "z-20 h-4 w-4 border-white bg-[#6b3d1e] ring-4 ring-[#6b3d1e]/30"
                        : "z-10 h-2.5 w-2.5 border-[#3b2112]/80 bg-white/90 hover:scale-125"
                    )}
                  />
                );
              }
            )}
          </motion.div>
        </div>

        {/* Right Highlighted Preference Callouts */}
        <div className="order-3 space-y-3 lg:col-span-4 lg:space-y-9">
          {rightCallouts.map((item) => {
            const highlighted = activeZone === item.zone;
            return (
              <div
                key={item.eyebrow}
                onMouseEnter={() => setActiveZone(item.zone)}
                onMouseLeave={() => setActiveZone(null)}
                className={cn(
                  "group relative flex items-center justify-between border px-4 py-3 transition-all duration-200 lg:justify-start lg:border-0 lg:bg-transparent lg:px-0 lg:py-1",
                  highlighted
                    ? "border-[#3b2112] bg-[#faf4e8] lg:bg-transparent"
                    : "border-[#eadcc4] bg-white"
                )}
              >
                {/* Desktop Hairline Leader Pin */}
                <span
                  aria-hidden="true"
                  className="hidden items-center lg:inline-flex"
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full border transition-colors duration-200",
                      highlighted
                        ? "border-[#6b3d1e] bg-[#6b3d1e]"
                        : "border-[#3b2112] bg-[#fffdf9]"
                    )}
                  />
                  <span
                    className={cn(
                      "h-px w-8 transition-colors duration-200 xl:w-12",
                      highlighted ? "bg-[#6b3d1e]" : "bg-[#d8c4a6]"
                    )}
                  />
                </span>

                <div className="space-y-0.5 lg:pl-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6d56]">
                    {item.eyebrow}
                  </p>
                  <p
                    className={cn(
                      "inline-block bg-[#3b2112] px-2.5 py-0.5 font-editorial text-base text-[#fffaf2] transition-transform duration-200 sm:text-lg",
                      highlighted && "scale-[1.03] bg-[#6b3d1e]"
                    )}
                  >
                    {item.value}
                  </p>
                  {item.swatches ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      {item.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 border border-black/15"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  ) : item.sub ? (
                    <p className="text-[11px] text-[#735742]">{item.sub}</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Scroll Prompt into the Unified Style DNA Card */}
      <div className="flex flex-col items-center border-t border-[#eadcc4] pt-4 text-center">
        <button
          type="button"
          onClick={onScrollToDetails}
          className="inline-flex cursor-pointer flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#735742] transition-colors hover:text-[#3b2112]"
        >
          <span>Scroll for full Style DNA breakdown</span>
          <ChevronDown
            className="h-4 w-4 animate-bounce text-[#3b2112]"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
