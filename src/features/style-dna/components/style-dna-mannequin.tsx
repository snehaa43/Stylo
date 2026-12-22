"use client";

import { useState } from "react";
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

interface MannequinPalette {
  topFill: string;
  topShade: string;
  layerFill: string;
  bottomFill: string;
  bottomShade: string;
  accentFill: string;
  stroke: string;
  swatches: string[];
}

function resolvePalette(
  colour?: StyleDnaQuestionnaireResponses["colourPreference"]
): MannequinPalette {
  switch (colour) {
    case "PASTEL":
      return {
        topFill: "#faf5f7",
        topShade: "#eedbe2",
        layerFill: "#d9cde8",
        bottomFill: "#c8ddd0",
        bottomShade: "#a9c5b4",
        accentFill: "#c89f9c",
        stroke: "#463d42",
        swatches: ["#f2ced3", "#d7cde8", "#c5e0d0", "#faf5ec"],
      };
    case "EARTHY":
      return {
        topFill: "#f5ede1",
        topShade: "#e3d3bc",
        layerFill: "#b85f3b",
        bottomFill: "#5a6342",
        bottomShade: "#434b30",
        accentFill: "#4a2c1a",
        stroke: "#2d1f16",
        swatches: ["#5a6342", "#b85f3b", "#4a2c1a", "#e3d3bc"],
      };
    case "VIBRANT":
      return {
        topFill: "#ffffff",
        topShade: "#eceef2",
        layerFill: "#c82d32",
        bottomFill: "#1e40af",
        bottomShade: "#163087",
        accentFill: "#f97316",
        stroke: "#1c1917",
        swatches: ["#c82d32", "#1e40af", "#f97316", "#eab308"],
      };
    case "NEUTRAL":
    default:
      return {
        topFill: "#fcfaf6",
        topShade: "#eae4d9",
        layerFill: "#2a2725",
        bottomFill: "#d5cbbd",
        bottomShade: "#bfb3a2",
        accentFill: "#4a3324",
        stroke: "#1d1a18",
        swatches: ["#1d1a18", "#d5cbbd", "#fcfaf6", "#78736d"],
      };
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

type HighlightZone = "aesthetic" | "fit" | "outfit" | "palette" | "priority" | "lifestyle" | null;

/**
 * Full-viewport sculptural atelier mannequin dynamically dressed from the
 * user's Style DNA preferences (colour palette, fit silhouette, outfit formula,
 * and aesthetic detailing) with crisp editorial preference callout pins.
 */
export function StyleDnaMannequin({
  analysis,
  responses,
  onScrollToDetails,
}: StyleDnaMannequinProps) {
  const reduced = useReducedMotion();
  const [activeZone, setActiveZone] = useState<HighlightZone>(null);

  const r = responses?.responses;
  const palette = resolvePalette(r?.colourPreference);
  const fit = r?.clothingFit ?? "RELAXED";
  const aesthetic = r?.fashionAesthetic ?? "MINIMALIST";
  const outfit = r?.outfitPreference ?? "COORDS_AND_LAYERS";

  // Silhouette width modifiers driven directly by clothingFit
  const shoulderSpread =
    fit === "OVERSIZED" ? 18 : fit === "STRUCTURED" ? 11 : fit === "FITTED" ? -4 : 6;
  const waistTaper =
    fit === "OVERSIZED" ? 18 : fit === "RELAXED" ? 8 : fit === "FITTED" ? -5 : 2;
  const legSpread =
    fit === "OVERSIZED" ? 16 : fit === "RELAXED" ? 8 : fit === "FITTED" ? -4 : 5;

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
    zone: HighlightZone;
    eyebrow: string;
    value: string;
    sub?: string;
    topClass: string;
  }[] = [
    {
      zone: "aesthetic",
      eyebrow: "Aesthetic",
      value: aestheticLabel,
      sub: analysis.primaryAesthetic.title,
      topClass: "lg:top-[16%]",
    },
    {
      zone: "fit",
      eyebrow: "Fit & Silhouette",
      value: `${fitLabel} Fit`,
      sub: analysis.preferredSilhouettes.fitFocus,
      topClass: "lg:top-[44%]",
    },
    {
      zone: "outfit",
      eyebrow: "Outfit Formula",
      value: outfitLabel,
      sub: experimentationLabel ? `${experimentationLabel} styling` : undefined,
      topClass: "lg:top-[72%]",
    },
  ];

  const rightCallouts: {
    zone: HighlightZone;
    eyebrow: string;
    value: string;
    sub?: string;
    swatches?: string[];
    topClass: string;
  }[] = [
    {
      zone: "palette",
      eyebrow: "Colour Palette",
      value: colourLabel,
      sub: analysis.preferredColourPalette.paletteName,
      swatches: palette.swatches,
      topClass: "lg:top-[18%]",
    },
    {
      zone: "priority",
      eyebrow: "Priority & Approach",
      value: trendLabel ? `${priorityLabel} · ${trendLabel}` : priorityLabel,
      sub: analysis.fashionPersonality.archetype,
      topClass: "lg:top-[48%]",
    },
    {
      zone: "lifestyle",
      eyebrow: "Lifestyle Focus",
      value: lifestyleLabel,
      sub: getOptionTitle("primaryGoal", r?.primaryGoal) ?? undefined,
      topClass: "lg:top-[76%]",
    },
  ];

  const isBottomDenim = outfit === "TOPS_AND_JEANS";
  const bottomMainColor = isBottomDenim ? "#455f80" : palette.bottomFill;
  const bottomDarkColor = isBottomDenim ? "#2f435d" : palette.bottomShade;

  return (
    <section
      aria-label="Style DNA Atelier Mannequin"
      className="relative flex min-h-[calc(100vh-7rem)] flex-col justify-between border border-[#e6d5b8] bg-[linear-gradient(180deg,#fffdf9_0%,#fdf9f0_100%)] px-5 py-6 sm:px-8 sm:py-8"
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
      <div className="relative my-auto grid flex-1 items-center gap-6 py-6 lg:grid-cols-12">
        {/* Left Callouts (Desktop positioned alongside mannequin; Mobile stacked below) */}
        <div className="order-2 space-y-3 lg:order-1 lg:col-span-4 lg:space-y-8">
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
                    ? "border-[#171615] bg-[#faf9f7] lg:bg-transparent"
                    : "border-[#eceae6] bg-white"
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

                {/* Desktop Hairline Leader Pin pointing straight into the Mannequin */}
                <span
                  aria-hidden="true"
                  className="hidden items-center lg:inline-flex"
                >
                  <span
                    className={cn(
                      "h-px w-10 transition-colors duration-200 xl:w-14",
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

        {/* Center Sculptural Atelier Mannequin SVG */}
        <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[430px] w-full max-w-[300px] items-center justify-center sm:h-[520px] sm:max-w-[340px]"
          >
            {/* Subtle architectural backdrop halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 inset-y-6 border border-[#f0eeea] bg-[radial-gradient(ellipse_at_50%_38%,#faf8f4_0%,#ffffff_76%)]"
            />

            <svg
              viewBox="0 0 320 560"
              className="relative z-10 h-full w-auto max-w-full overflow-visible"
              role="img"
              aria-label={`Mannequin styled in ${aestheticLabel} aesthetic, ${colourLabel} palette, ${fitLabel} fit, and ${outfitLabel}`}
            >
              <defs>
                <radialGradient id="pedestal-shadow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#1c1714" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#1c1714" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="brass-stand" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8c6c42" />
                  <stop offset="45%" stopColor="#dfc293" />
                  <stop offset="100%" stopColor="#775832" />
                </linearGradient>
                <linearGradient id="linen-form" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e8dfd1" />
                  <stop offset="50%" stopColor="#f6f0e6" />
                  <stop offset="100%" stopColor="#dcd1c1" />
                </linearGradient>
              </defs>

              {/* Soft floor shadow */}
              <ellipse cx="160" cy="534" rx="72" ry="11" fill="url(#pedestal-shadow)" />

              {/* Atelier Mannequin Pedestal & Brass Pole */}
              <rect x="157" y="420" width="6" height="106" fill="url(#brass-stand)" />
              <path
                d="M114 528 Q160 518 206 528 L212 534 L108 534 Z"
                fill="#241c17"
              />
              <ellipse cx="160" cy="524" rx="18" ry="4" fill="url(#brass-stand)" />

              {/* Dressmaker Finial Neck Cap + Linen Form Neck */}
              <ellipse cx="160" cy="34" rx="11" ry="8" fill="url(#brass-stand)" />
              <rect x="155" y="40" width="10" height="8" fill="#5e4527" />
              <path
                d="M144 48 L176 48 L180 86 L140 86 Z"
                fill="url(#linen-form)"
                stroke="#b7ab9b"
                strokeWidth="1.2"
              />
              {/* Classic dressmaker vertical seam line on neck */}
              <line
                x1="160"
                y1="48"
                x2="160"
                y2="86"
                stroke="#c8bdb0"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />

              {/* Subtle mannequin lower legs/stand silhouette behind bottoms */}
              <line x1="142" y1="360" x2="140" y2="494" stroke="#d5ccc0" strokeWidth="1.2" />
              <line x1="178" y1="360" x2="180" y2="494" stroke="#d5ccc0" strokeWidth="1.2" />

              {/* =============================================================
                  LOWER GARMENT (Dresses/Skirts vs Trousers vs Denim)
                 ============================================================= */}
              <g
                className="transition-opacity duration-200"
                opacity={
                  activeZone &&
                  activeZone !== "outfit" &&
                  activeZone !== "palette" &&
                  activeZone !== "fit"
                    ? 0.82
                    : 1
                }
              >
                {outfit === "DRESSES_AND_SKIRTS" ? (
                  <>
                    {/* Fluid Editorial Midi Skirt / Dress Lower Drape */}
                    <path
                      d={`M${116 - waistTaper * 0.35} 226 L${204 + waistTaper * 0.35} 226 L${232 + legSpread * 0.8} 458 C196 472 124 472 ${88 - legSpread * 0.8} 458 Z`}
                      fill={palette.bottomFill}
                      stroke={palette.stroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Soft vertical drape folds */}
                    <path
                      d={`M138 228 L${124 - legSpread * 0.3} 462 M160 228 L160 465 M182 228 L${196 + legSpread * 0.3} 462`}
                      stroke={palette.bottomShade}
                      strokeWidth="1.3"
                      opacity="0.7"
                    />
                    {aesthetic === "BOHEMIAN_VINTAGE" ? (
                      <path
                        d={`M${102 - legSpread * 0.4} 348 Q160 360 ${218 + legSpread * 0.4} 348 M${94 - legSpread * 0.6} 410 Q160 422 ${226 + legSpread * 0.6} 410`}
                        fill="none"
                        stroke={palette.accentFill}
                        strokeWidth="1.4"
                        opacity="0.7"
                      />
                    ) : null}
                  </>
                ) : (
                  <>
                    {/* Tailored Trousers / Wide-Leg Denim */}
                    <path
                      d={`M${114 - waistTaper * 0.4} 224 L${206 + waistTaper * 0.4} 224 L${222 + legSpread} 468 L${170 + legSpread * 0.3} 468 L160 300 L${150 - legSpread * 0.3} 468 L${98 - legSpread} 468 Z`}
                      fill={bottomMainColor}
                      stroke={palette.stroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Center crease / seam details */}
                    <line
                      x1="160"
                      y1="224"
                      x2="160"
                      y2="292"
                      stroke={bottomDarkColor}
                      strokeWidth="1.3"
                    />
                    {fit === "STRUCTURED" || outfit === "SHIRTS_AND_TROUSERS" ? (
                      <>
                        <line
                          x1="132"
                          y1="238"
                          x2={124 - legSpread * 0.4}
                          y2="462"
                          stroke={bottomDarkColor}
                          strokeWidth="1"
                          opacity="0.65"
                        />
                        <line
                          x1="188"
                          y1="238"
                          x2={196 + legSpread * 0.4}
                          y2="462"
                          stroke={bottomDarkColor}
                          strokeWidth="1"
                          opacity="0.65"
                        />
                      </>
                    ) : null}
                    {isBottomDenim ? (
                      <>
                        <path
                          d={`M${116 - waistTaper * 0.3} 244 Q130 252 136 232`}
                          fill="none"
                          stroke="#d6c5a3"
                          strokeWidth="1.1"
                          opacity="0.8"
                        />
                        <path
                          d={`M${204 + waistTaper * 0.3} 244 Q190 252 184 232`}
                          fill="none"
                          stroke="#d6c5a3"
                          strokeWidth="1.1"
                          opacity="0.8"
                        />
                      </>
                    ) : null}
                  </>
                )}

                {/* Waistband / Belt Accent */}
                <rect
                  x={112 - waistTaper * 0.4}
                  y="218"
                  width={96 + waistTaper * 0.8}
                  height="11"
                  fill={palette.accentFill}
                  stroke={palette.stroke}
                  strokeWidth="1.1"
                />
                <rect
                  x="153"
                  y="216"
                  width="14"
                  height="15"
                  fill="none"
                  stroke="#dfc293"
                  strokeWidth="1.8"
                />
              </g>

              {/* =============================================================
                  UPPER GARMENT (Shirt, Top, Dress Bodice, or Layered Blazer/Jacket)
                 ============================================================= */}
              <g
                className="transition-opacity duration-200"
                opacity={
                  activeZone &&
                  activeZone !== "aesthetic" &&
                  activeZone !== "fit" &&
                  activeZone !== "palette"
                    ? 0.85
                    : 1
                }
              >
                {/* Base Top / Shirt / Bodice */}
                <path
                  d={`M136 82 L184 82 L${224 + shoulderSpread} 112 L${240 + shoulderSpread} 232 L${210 + shoulderSpread * 0.7} 236 L${198 + waistTaper * 0.5} 148 L${206 + waistTaper * 0.4} 224 L${114 - waistTaper * 0.4} 224 L${122 - waistTaper * 0.5} 148 L${110 - shoulderSpread * 0.7} 236 L${80 - shoulderSpread} 232 L${96 - shoulderSpread} 112 Z`}
                  fill={palette.topFill}
                  stroke={palette.stroke}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                {/* Collar / Placket Detail for Shirts & Minimalist */}
                {outfit === "SHIRTS_AND_TROUSERS" ||
                aesthetic === "MINIMALIST" ? (
                  <>
                    <path
                      d="M136 82 L152 108 L160 96 L168 108 L184 82"
                      fill={palette.topShade}
                      stroke={palette.stroke}
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="160"
                      y1="96"
                      x2="160"
                      y2="218"
                      stroke={palette.stroke}
                      strokeWidth="1"
                      opacity="0.45"
                    />
                  </>
                ) : (
                  <path
                    d="M138 82 Q160 104 182 82"
                    fill="none"
                    stroke={palette.stroke}
                    strokeWidth="1.4"
                  />
                )}

                {/* Layered Outerwear / Tailored Blazer for Co-ords, Old Money, Structured, or Streetwear */}
                {outfit === "COORDS_AND_LAYERS" ||
                aesthetic === "OLD_MONEY" ||
                aesthetic === "STREETWEAR" ||
                fit === "STRUCTURED" ? (
                  <g>
                    {/* Left jacket panel */}
                    <path
                      d={`M136 82 L${94 - shoulderSpread} 112 L${76 - shoulderSpread} 244 L${108 - shoulderSpread * 0.7} 248 L${118 - waistTaper * 0.4} 152 L${112 - waistTaper * 0.5} 266 L154 266 L154 146 Z`}
                      fill={palette.layerFill}
                      stroke={palette.stroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Right jacket panel */}
                    <path
                      d={`M184 82 L${226 + shoulderSpread} 112 L${244 + shoulderSpread} 244 L${212 + shoulderSpread * 0.7} 248 L${202 + waistTaper * 0.4} 152 L${208 + waistTaper * 0.5} 266 L166 266 L166 146 Z`}
                      fill={palette.layerFill}
                      stroke={palette.stroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Tailored Lapels */}
                    <path
                      d="M136 82 L124 122 L138 130 L130 144 L154 166"
                      fill="none"
                      stroke={palette.stroke}
                      strokeWidth="1.2"
                      opacity="0.8"
                    />
                    <path
                      d="M184 82 L196 122 L182 130 L190 144 L166 166"
                      fill="none"
                      stroke={palette.stroke}
                      strokeWidth="1.2"
                      opacity="0.8"
                    />
                    {/* Old Money draped shoulder knit or double-breasted buttons */}
                    {aesthetic === "OLD_MONEY" ? (
                      <>
                        <path
                          d={`M${102 - shoulderSpread * 0.5} 108 Q160 138 ${218 + shoulderSpread * 0.5} 108`}
                          fill="none"
                          stroke="#faf6ee"
                          strokeWidth="12"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M${102 - shoulderSpread * 0.5} 108 Q160 138 ${218 + shoulderSpread * 0.5} 108`}
                          fill="none"
                          stroke="#c8beaf"
                          strokeWidth="1"
                          strokeLinecap="round"
                        />
                      </>
                    ) : null}
                    {aesthetic === "STREETWEAR" ? (
                      <>
                        <rect
                          x={118 - waistTaper * 0.2}
                          y="206"
                          width="26"
                          height="30"
                          fill="none"
                          stroke={palette.topFill}
                          strokeWidth="1.2"
                          opacity="0.55"
                        />
                        <rect
                          x={176 + waistTaper * 0.2}
                          y="206"
                          width="26"
                          height="30"
                          fill="none"
                          stroke={palette.topFill}
                          strokeWidth="1.2"
                          opacity="0.55"
                        />
                      </>
                    ) : null}
                  </g>
                ) : null}

                {/* Bohemian / Vintage Pendant Accent */}
                {aesthetic === "BOHEMIAN_VINTAGE" ? (
                  <g>
                    <path
                      d="M144 88 Q160 134 176 88"
                      fill="none"
                      stroke="#b58946"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx="160"
                      cy="126"
                      r="6"
                      fill="#dfc293"
                      stroke="#7a5824"
                      strokeWidth="1.2"
                    />
                  </g>
                ) : null}
              </g>

              {/* Active Highlight Pulse Ring on Mannequin when hovering a preference */}
              {activeZone ? (
                <circle
                  cx={
                    activeZone === "aesthetic"
                      ? 160
                      : activeZone === "palette"
                        ? 196
                        : activeZone === "fit"
                          ? 124
                          : activeZone === "priority"
                            ? 160
                            : 160
                  }
                  cy={
                    activeZone === "aesthetic"
                      ? 110
                      : activeZone === "palette"
                        ? 162
                        : activeZone === "fit"
                          ? 218
                          : activeZone === "priority"
                            ? 224
                            : 342
                  }
                  r="9"
                  fill="#6b3d1e"
                  fillOpacity="0.22"
                  stroke="#6b3d1e"
                  strokeWidth="1.6"
                />
              ) : null}
            </svg>
          </motion.div>
        </div>

        {/* Right Callouts */}
        <div className="order-3 space-y-3 lg:col-span-4 lg:space-y-8">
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
                    ? "border-[#171615] bg-[#faf9f7] lg:bg-transparent"
                    : "border-[#eceae6] bg-white"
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
                      "h-px w-10 transition-colors duration-200 xl:w-14",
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
      <div className="flex flex-col items-center border-t border-[#eceae6] pt-4 text-center">
        <button
          type="button"
          onClick={onScrollToDetails}
          className="inline-flex cursor-pointer flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6b655e] transition-colors hover:text-[#171615]"
        >
          <span>Scroll for full Style DNA breakdown</span>
          <ChevronDown
            className="h-4 w-4 animate-bounce text-[#171615]"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
