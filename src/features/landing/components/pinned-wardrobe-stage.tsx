"use client";

import { useState } from "react";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Box, Check, Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

interface PinnedWardrobeStageProps {
  progress: MotionValue<number>;
  activeIndex: number;
  isDarkTheme: boolean;
}

/**
 * Floating garment centerpiece inspired by Salterne's scroll-scrubbed object:
 * Starts as a single minimalist Ivory Linen Shirt floating freely with no card
 * box, then progressively assembles real outfit elements onto it on scroll:
 *   01 STYLE DNA  -> Standalone sculpted Ivory Linen Shirt + tailor seam tags
 *   02 WARDROBE   -> Indigo Straight Trousers + woven leather belt snap on
 *   03 AI STYLIST -> Botanical Sage Overshirt drapes over shoulders + White Sneakers land below
 *   04 SMART BUY  -> Structured Leather Tote + minimal watch/sunglasses glide in + clarity badge
 *   05 STYLO      -> Runway pedestal rises + woven Tomato/Ivory Stole drapes diagonally + sparkle motes
 */
export function PinnedWardrobeStage({
  progress,
  activeIndex,
  isDarkTheme,
}: PinnedWardrobeStageProps) {
  const reduced = useReducedMotion();
  const [inspectMode, setInspectMode] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Overall floating posture scrubbed gently across the 5 chapters
  const stageRotateZ = useTransform(
    progress,
    [0, 0.2, 0.45, 0.7, 0.9, 1],
    [-4, -1.5, 1.5, -2, 0, 0]
  );
  const stageY = useTransform(
    progress,
    [0, 0.22, 0.5, 0.75, 1],
    [16, -4, -12, -14, -18]
  );
  const stageScale = useTransform(
    progress,
    [0, 0.2, 0.48, 0.75, 0.94, 1],
    [1.06, 0.96, 0.94, 0.95, 1.0, 1.0]
  );

  // Ch 01: Base shirt sits centered early, then nudges up slightly to make room for trousers
  const shirtY = useTransform(progress, [0, 0.16, 0.28], [46, 36, 0]);

  // Ch 01 -> 02: Tailor measurement pin fades out as wardrobe assembly starts
  const dnaPinOpacity = useTransform(progress, [0, 0.14, 0.22], [1, 1, 0]);

  // Ch 02: Straight Indigo Trousers glide up from below to snap under shirt hem
  const trousersY = useTransform(progress, [0.14, 0.28], [220, 0]);
  const trousersOpacity = useTransform(progress, [0.14, 0.25], [0, 1]);

  // Ch 02: Woven Belt slides in across the waist
  const beltScaleX = useTransform(progress, [0.22, 0.31], [0.2, 1]);
  const beltOpacity = useTransform(progress, [0.22, 0.29], [0, 1]);

  // Ch 03: Botanical Sage Overshirt sweeps down from above & drapes open over the shirt
  const overshirtY = useTransform(progress, [0.34, 0.48], [-240, 0]);
  const overshirtOpacity = useTransform(progress, [0.35, 0.46], [0, 1]);
  const overshirtScale = useTransform(progress, [0.34, 0.48], [1.08, 1]);

  // Ch 03: Minimal White Sneakers glide up beneath trouser cuffs
  const sneakersY = useTransform(progress, [0.4, 0.52], [140, 0]);
  const sneakersOpacity = useTransform(progress, [0.4, 0.5], [0, 1]);

  // Ch 03: Context badge floats in briefly during AI Stylist chapter
  const stylistChipOpacity = useTransform(
    progress,
    [0.44, 0.5, 0.6, 0.66],
    [0, 1, 1, 0]
  );
  const stylistChipY = useTransform(progress, [0.44, 0.5, 0.66], [14, 0, -10]);

  // Ch 04: Structured Leather Tote descends smoothly on the right + minimalist watch/shades on left
  const toteX = useTransform(progress, [0.57, 0.7], [130, 0]);
  const toteY = useTransform(progress, [0.57, 0.7], [-90, 0]);
  const toteOpacity = useTransform(progress, [0.58, 0.68], [0, 1]);

  const watchX = useTransform(progress, [0.6, 0.72], [-110, 0]);
  const watchOpacity = useTransform(progress, [0.6, 0.7], [0, 1]);

  const smartBuyBadgeOpacity = useTransform(
    progress,
    [0.64, 0.71, 0.8, 0.86],
    [0, 1, 1, 0]
  );

  // Ch 05: Runway Pedestal rises + Woven Tomato/Ivory Stole drapes diagonally + sparkle motes
  const pedestalY = useTransform(progress, [0.78, 0.9], [110, 0]);
  const pedestalOpacity = useTransform(progress, [0.78, 0.88], [0, 1]);

  const stoleY = useTransform(progress, [0.8, 0.92], [-140, 0]);
  const stoleOpacity = useTransform(progress, [0.8, 0.9], [0, 1]);

  const motesOpacity = useTransform(progress, [0.84, 0.93], [0, 1]);
  const motesScale = useTransform(progress, [0.84, 0.96], [0.75, 1.08]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!inspectMode || reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 16, ry: nx * 20 });
  }

  return (
    <>
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        className={cn(
          "sticky top-0 z-20 flex h-screen w-full items-center justify-center overflow-hidden",
          inspectMode ? "pointer-events-auto cursor-grab" : "pointer-events-none"
        )}
      >
        <motion.div
          style={
            reduced
              ? undefined
              : {
                  y: stageY,
                  rotateZ: stageRotateZ,
                  scale: stageScale,
                }
          }
          animate={
            inspectMode && !reduced
              ? { rotateX: tilt.rx, rotateY: tilt.ry }
              : { rotateX: 0, rotateY: 0 }
          }
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          className="relative flex h-[340px] w-[320px] items-center justify-center sm:h-[450px] sm:w-[420px] lg:h-[510px] lg:w-[480px]"
        >
          {/* Soft elliptical floor shadow beneath the floating garment */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 h-8 w-[52%] rounded-full bg-[#131d16]/32 blur-xl"
          />

          {/* CH 05: Dark botanical sage runway pedestal rising beneath sneakers */}
          <motion.div
            aria-hidden="true"
            style={
              reduced
                ? { opacity: 0 }
                : { y: pedestalY, opacity: pedestalOpacity }
            }
            className="absolute bottom-1 h-11 w-[58%] rounded-full border border-[#dce6d9]/25 bg-gradient-to-b from-[#344c3a] to-[#1b291f] shadow-2xl"
          />

          {/* CH 05: Radiant sage & tomato-red tailoring motes around completed look */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 460 500"
            style={
              reduced
                ? { opacity: 0 }
                : { opacity: motesOpacity, scale: motesScale }
            }
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle cx="88" cy="112" r="4" fill="#df4329" opacity="0.9" />
            <circle cx="378" cy="94" r="3.5" fill="#dce6d9" opacity="0.85" />
            <circle cx="64" cy="272" r="3" fill="#dce6d9" opacity="0.7" />
            <circle cx="398" cy="252" r="4.5" fill="#df4329" opacity="0.85" />
            <circle cx="116" cy="404" r="3" fill="#f6f4ec" opacity="0.75" />
            <circle cx="352" cy="392" r="3.5" fill="#dce6d9" opacity="0.8" />
            <path
              d="M358 140 L362 150 L372 154 L362 158 L358 168 L354 158 L344 154 L354 150 Z"
              fill="#df4329"
              opacity="0.9"
            />
            <path
              d="M96 178 L99 185 L106 188 L99 191 L96 198 L93 191 L86 188 L93 185 Z"
              fill="#f6f4ec"
              opacity="0.8"
            />
          </motion.svg>

          {/* ==============================================================
              MAIN SCULPTED FLOATING GARMENT ASSEMBLY (NO CARD BOX!)
              All coordinates live inside a unified 460x500 fashion canvas so
              every element snaps onto exact anatomical garment landmarks.
              ============================================================== */}
          <div className="relative h-full w-full">
            {/* LAYER 1 (Ch 02): Tailored Indigo Straight Trousers */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Tailored indigo straight trousers"
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: trousersY, opacity: trousersOpacity }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_18px_28px_rgba(18,28,21,0.28)]"
            >
              {/* Trousers silhouette */}
              <path
                d="M174 218 L286 218 L296 426 L246 426 L230 296 L214 426 L164 426 Z"
                fill="#2F4258"
                stroke="#1E2C3B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Subtle vertical crease highlights */}
              <path
                d="M196 246 L188 418 M264 246 L272 418"
                stroke="#5A728F"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.55"
              />
              {/* Pocket stitch & fly detail */}
              <path
                d="M178 228 Q194 246 196 262 M282 228 Q266 246 264 262"
                fill="none"
                stroke="#6C85A3"
                strokeWidth="1.4"
                opacity="0.65"
              />
              <line
                x1="230"
                y1="220"
                x2="230"
                y2="270"
                stroke="#1E2C3B"
                strokeWidth="2"
              />
              {/* Clean rolled ankle cuffs */}
              <rect
                x="163"
                y="414"
                width="52"
                height="13"
                rx="3"
                fill="#3B526C"
                stroke="#1E2C3B"
                strokeWidth="1.8"
              />
              <rect
                x="245"
                y="414"
                width="52"
                height="13"
                rx="3"
                fill="#3B526C"
                stroke="#1E2C3B"
                strokeWidth="1.8"
              />
            </motion.svg>

            {/* LAYER 2 (Ch 01 — HERO BASE CLOTHING ITEM): Sculpted Ivory Linen Shirt */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Ivory linen shirt"
              style={reduced ? undefined : { y: shirtY }}
              className="absolute inset-0 h-full w-full drop-shadow-[0_22px_34px_rgba(18,28,21,0.22)]"
            >
              {/* Shirt body & relaxed sleeves */}
              <path
                d="M150 92 L196 76 L230 96 L264 76 L310 92 L352 174 L314 192 L294 146 L290 238 C264 246 196 246 170 238 L166 146 L146 192 L108 174 Z"
                fill="#FCFBF6"
                stroke="#C9C5B7"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Tailored mandarin / spread collar */}
              <path
                d="M196 76 L230 112 L264 76 L250 68 Q230 78 210 68 Z"
                fill="#F1EFE4"
                stroke="#B8B3A3"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Center placket & natural coconut/wood buttons */}
              <line
                x1="230"
                y1="110"
                x2="230"
                y2="241"
                stroke="#DDD8C9"
                strokeWidth="2"
              />
              <circle cx="230" cy="134" r="3.2" fill="#8C7A65" />
              <circle cx="230" cy="164" r="3.2" fill="#8C7A65" />
              <circle cx="230" cy="194" r="3.2" fill="#8C7A65" />
              <circle cx="230" cy="222" r="3.2" fill="#8C7A65" />
              {/* Chest pocket & soft linen drape folds */}
              <path
                d="M250 132 L278 132 L278 160 L264 166 L250 160 Z"
                fill="#F5F3E9"
                stroke="#CCC7B8"
                strokeWidth="1.5"
              />
              <path
                d="M188 148 Q192 184 184 228 M274 176 Q270 202 274 230"
                fill="none"
                stroke="#E4DFD1"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Sleeve cuff folds */}
              <path
                d="M114 166 L151 183 M346 166 L309 183"
                stroke="#C9C5B7"
                strokeWidth="2"
              />
            </motion.svg>

            {/* LAYER 2b (Ch 01): Subtle Style DNA tailoring pin floating on base shirt */}
            <motion.div
              style={reduced ? { opacity: 0 } : { opacity: dnaPinOpacity }}
              className="pointer-events-none absolute left-[58%] top-[34%] flex items-center gap-1.5 rounded-full border border-[#1e2a21]/15 bg-[#fdfcf8]/95 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1e2a21] shadow-md"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--tomato)]" />
              Ivory Linen · Relaxed
            </motion.div>

            {/* LAYER 3 (Ch 02): Woven Espresso Leather Belt with Brass Buckle */}
            <motion.svg
              viewBox="0 0 460 500"
              aria-hidden="true"
              style={
                reduced
                  ? { opacity: 1 }
                  : {
                      scaleX: beltScaleX,
                      opacity: beltOpacity,
                      transformOrigin: "50% 45%",
                    }
              }
              className="absolute inset-0 h-full w-full"
            >
              <rect
                x="170"
                y="214"
                width="120"
                height="13"
                rx="3"
                fill="#5A3E2B"
                stroke="#3A271B"
                strokeWidth="1.8"
              />
              {/* Brass buckle */}
              <rect
                x="220"
                y="211.5"
                width="20"
                height="18"
                rx="3"
                fill="none"
                stroke="#D4AF6A"
                strokeWidth="3"
              />
              <line
                x1="230"
                y1="213"
                x2="230"
                y2="228"
                stroke="#D4AF6A"
                strokeWidth="2"
              />
            </motion.svg>

            {/* LAYER 4 (Ch 03): Open Botanical Sage Structured Overshirt draping over shoulders */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Botanical sage structured overshirt layer"
              style={
                reduced
                  ? { opacity: 1 }
                  : {
                      y: overshirtY,
                      opacity: overshirtOpacity,
                      scale: overshirtScale,
                    }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_18px_26px_rgba(18,28,21,0.28)]"
            >
              {/* Left open lapel & sleeve */}
              <path
                d="M196 76 L142 92 L94 188 L134 206 L156 154 L154 274 L208 270 L204 118 Z"
                fill="#5D775F"
                stroke="#384B3A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Right open lapel & sleeve */}
              <path
                d="M264 76 L318 92 L366 188 L326 206 L304 154 L306 274 L252 270 L256 118 Z"
                fill="#5D775F"
                stroke="#384B3A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Structured collar fold & utility pockets */}
              <path
                d="M196 76 L180 124 L204 118 M264 76 L280 124 L256 118"
                fill="#4D664F"
                stroke="#384B3A"
                strokeWidth="1.8"
              />
              <rect
                x="166"
                y="188"
                width="30"
                height="34"
                rx="4"
                fill="#516A53"
                stroke="#384B3A"
                strokeWidth="1.5"
              />
              <rect
                x="264"
                y="188"
                width="30"
                height="34"
                rx="4"
                fill="#516A53"
                stroke="#384B3A"
                strokeWidth="1.5"
              />
              {/* Rolled sage cuffs showing ivory lining */}
              <path
                d="M99 178 L138 196 M361 178 L322 196"
                stroke="#DCE6D9"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </motion.svg>

            {/* LAYER 5 (Ch 03): Minimal Off-White Sneakers beneath trouser cuffs */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Minimal off-white sneakers"
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: sneakersY, opacity: sneakersOpacity }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_12px_18px_rgba(18,28,21,0.28)]"
            >
              {/* Left sneaker */}
              <path
                d="M158 432 C164 416 196 416 212 432 L214 446 C214 452 208 456 200 456 L146 456 C138 456 134 450 138 442 Z"
                fill="#FAF9F4"
                stroke="#BFC4B9"
                strokeWidth="2"
              />
              <rect
                x="137"
                y="451"
                width="77"
                height="7"
                rx="3"
                fill="#E5E3D8"
                stroke="#BFC4B9"
                strokeWidth="1.5"
              />
              {/* Right sneaker */}
              <path
                d="M302 432 C296 416 264 416 248 432 L246 446 C246 452 252 456 260 456 L314 456 C322 456 326 450 322 442 Z"
                fill="#FAF9F4"
                stroke="#BFC4B9"
                strokeWidth="2"
              />
              <rect
                x="246"
                y="451"
                width="77"
                height="7"
                rx="3"
                fill="#E5E3D8"
                stroke="#BFC4B9"
                strokeWidth="1.5"
              />
              {/* Subtle tomato-red heel tab accents */}
              <rect x="202" y="434" width="6" height="8" rx="2" fill="#df4329" />
              <rect x="252" y="434" width="6" height="8" rx="2" fill="#df4329" />
            </motion.svg>

            {/* LAYER 6 (Ch 04): Structured Tan Leather Tote Bag gliding in on the right */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Structured tan leather tote bag"
              style={
                reduced
                  ? { opacity: 1 }
                  : { x: toteX, y: toteY, opacity: toteOpacity }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_20px_28px_rgba(18,28,21,0.34)]"
            >
              {/* Handle */}
              <path
                d="M352 254 C352 216 396 216 396 254"
                fill="none"
                stroke="#8A5739"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Tote body */}
              <path
                d="M328 254 L420 254 L412 344 C411 350 406 354 400 354 L348 354 C342 354 337 350 336 344 Z"
                fill="#BC7E58"
                stroke="#7A4C30"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Subtle gold clasp & stitch line */}
              <line
                x1="334"
                y1="266"
                x2="414"
                y2="266"
                stroke="#E5C09D"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <circle cx="374" cy="276" r="3.5" fill="#F2D7A4" />
            </motion.svg>

            {/* LAYER 7 (Ch 04): Minimal Watch & Sunglasses gliding in on the left */}
            <motion.svg
              viewBox="0 0 460 500"
              aria-hidden="true"
              style={
                reduced
                  ? { opacity: 1 }
                  : { x: watchX, opacity: watchOpacity }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_14px_22px_rgba(18,28,21,0.28)]"
            >
              {/* Classic minimalist watch floating near left wrist */}
              <rect
                x="78"
                y="214"
                width="14"
                height="58"
                rx="4"
                fill="#4E3829"
                stroke="#2C1E15"
                strokeWidth="1.5"
              />
              <circle
                cx="85"
                cy="243"
                r="14"
                fill="#FAF9F4"
                stroke="#C9B27D"
                strokeWidth="3"
              />
              <line
                x1="85"
                y1="243"
                x2="85"
                y2="234"
                stroke="#1e2a21"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <line
                x1="85"
                y1="243"
                x2="92"
                y2="246"
                stroke="#df4329"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </motion.svg>

            {/* LAYER 8 (Ch 05 Climax): Woven Tomato-Terracotta & Cream Accent Stole / Scarf */}
            <motion.svg
              viewBox="0 0 460 500"
              role="img"
              aria-label="Woven tomato red and ivory silk stole accent"
              style={
                reduced
                  ? { opacity: 0 }
                  : { y: stoleY, opacity: stoleOpacity }
              }
              className="absolute inset-0 h-full w-full drop-shadow-[0_14px_24px_rgba(18,28,21,0.34)]"
            >
              <path
                d="M192 84 C204 102 226 112 248 106 C264 102 276 90 284 82 L302 98 C288 118 266 128 242 132 L256 266 L224 274 L214 132 C196 126 184 112 178 96 Z"
                fill="#df4329"
                stroke="#a52b17"
                strokeWidth="2"
                strokeLinejoin="round"
                opacity="0.95"
              />
              {/* Cream woven border stripes along stole */}
              <path
                d="M230 132 L238 268 M242 130 L250 264"
                stroke="#f6f4ec"
                strokeWidth="2"
                opacity="0.7"
              />
              {/* Delicate fringe */}
              <path
                d="M226 274 L225 284 M234 272 L233 283 M242 270 L242 281 M250 268 L250 279"
                stroke="#f6f4ec"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.85"
              />
            </motion.svg>

            {/* CH 03 Floating AI Stylist Context Pill */}
            <motion.div
              style={
                reduced
                  ? { opacity: 0 }
                  : { opacity: stylistChipOpacity, y: stylistChipY }
              }
              className="pointer-events-none absolute -top-2 inset-x-0 flex justify-center gap-2"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#26382b]/20 bg-[#26382b] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#f6f4ec] shadow-lg">
                <Sparkles className="h-3 w-3 text-[var(--tomato)]" />
                100% Owned Pieces
              </span>
              <span className="inline-flex items-center rounded-full border border-[#d9dfd4] bg-[#fdfcf8]/95 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1e2a21] shadow-lg">
                Sage Layer · Breathable
              </span>
            </motion.div>

            {/* CH 04 Floating Smart Buy Check Pill near Tote */}
            <motion.div
              style={reduced ? { opacity: 0 } : { opacity: smartBuyBadgeOpacity }}
              className="pointer-events-none absolute bottom-[22%] right-0 flex items-center gap-1.5 rounded-full border border-[#dce6d9]/40 bg-[#fdfcf8] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1e2a21] shadow-xl"
            >
              <Check className="h-3 w-3 text-[var(--tomato)]" />
              0 Duplicates · +5 Outfits
            </motion.div>

            {/* Subtle chapter progress micro-tag on bottom edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 inset-x-0 flex justify-center"
            >
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-[0.22em] transition-colors duration-300",
                  isDarkTheme ? "text-[#dce6d9]/65" : "text-[#506053]/70"
                )}
              >
                {activeIndex === 0 && "BASE PIECE · IVORY LINEN SHIRT"}
                {activeIndex === 1 && "+ INDIGO TROUSERS & LEATHER BELT"}
                {activeIndex === 2 && "+ SAGE OVERSHIRT & WHITE SNEAKERS"}
                {activeIndex === 3 && "+ TAN TOTE & MINIMAL WATCH"}
                {activeIndex === 4 && "+ WOVEN STOLE · COMPLETE LOOK"}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom-right floating 3D inspect utility button */}
      <button
        type="button"
        onClick={() => setInspectMode((v) => !v)}
        aria-pressed={inspectMode}
        title={inspectMode ? "Exit 3D inspect mode" : "Inspect outfit in 3D"}
        className={cn(
          "fixed bottom-5 right-5 z-40 hidden h-11 w-11 items-center justify-center rounded-full border shadow-lg transition-all duration-200 sm:inline-flex cursor-pointer",
          inspectMode
            ? "border-[var(--tomato)] bg-[var(--tomato)] text-[var(--tomato-foreground)]"
            : isDarkTheme
              ? "border-[#f6f4ec]/25 bg-[#26382b]/90 text-[#f6f4ec] hover:border-[#f6f4ec]/60"
              : "border-[#1e2a21]/20 bg-[#fdfcf8]/95 text-[#1e2a21] hover:border-[#1e2a21]/50"
        )}
      >
        <Box className="h-4 w-4" aria-hidden="true" />
      </button>
    </>
  );
}
