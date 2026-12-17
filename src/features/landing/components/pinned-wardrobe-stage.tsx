"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { Box, Check, Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

interface PinnedWardrobeStageProps {
  progress: MotionValue<number>;
  activeIndex: number;
  isDarkTheme: boolean;
}

/**
 * Sticky/pinned 3D-tilted centerpiece stage inspired by Salterne's floating bar.
 * Scrubs reversibly across all 5 Stylo chapters:
 *   01 STYLE DNA  -> Closed linen & sage Atelier Lookbook Folio
 *   02 WARDROBE   -> Folio cover lifts off the top edge, revealing owned SVG garments
 *   03 AI STYLIST -> Garments lock into a coordinated 3-piece outfit + context pills
 *   04 SMART BUY  -> Candidate tote descends with duplicate/budget clarity badge
 *   05 STYLO      -> Pedestal rises; lookbook snaps open into a 3-look fashion triad
 */
export function PinnedWardrobeStage({
  progress,
  activeIndex,
  isDarkTheme,
}: PinnedWardrobeStageProps) {
  const reduced = useReducedMotion();
  const [inspectMode, setInspectMode] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Overall subtle floating orientation scrubbed by scroll
  const stageRotateZ = useTransform(
    progress,
    [0, 0.22, 0.45, 0.68, 0.88, 1],
    [-6, -2, 2, -3, 0, 0]
  );
  const stageY = useTransform(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -10, 4, -8, -4]
  );
  const stageScale = useTransform(
    progress,
    [0, 0.2, 0.5, 0.8, 0.94, 1],
    [1, 1.03, 1.02, 1, 1.06, 1.04]
  );

  // Ch 01 -> 02: Lookbook folio lid lifts straight up off the top edge (like Salterne's lid!)
  const lidY = useTransform(progress, [0.12, 0.26, 0.68, 0.78], [0, -440, -440, -240]);
  const lidOpacity = useTransform(progress, [0.16, 0.25, 0.68, 0.78], [1, 0, 0, 0]);

  // Ch 02 -> 03: Wardrobe garments spread & align into outfit stack
  const shirtX = useTransform(progress, [0.18, 0.34, 0.52, 0.84, 0.94], [0, -56, -68, -74, -124]);
  const shirtY = useTransform(progress, [0.18, 0.34, 0.52, 0.84, 0.94], [12, -26, -28, -22, -16]);
  const shirtRotate = useTransform(progress, [0.18, 0.34, 0.84, 0.94], [0, -8, -6, -12]);

  const kurtiX = useTransform(progress, [0.18, 0.34, 0.52, 0.84, 0.94], [0, 56, 68, 70, 124]);
  const kurtiY = useTransform(progress, [0.18, 0.34, 0.52, 0.84, 0.94], [16, -18, -14, -16, -12]);
  const kurtiRotate = useTransform(progress, [0.18, 0.34, 0.84, 0.94], [0, 8, 5, 12]);

  const bottomY = useTransform(progress, [0.18, 0.36, 0.54, 0.84, 0.94], [24, 48, 54, 46, 26]);
  const bottomScale = useTransform(progress, [0.18, 0.38, 0.88], [0.92, 1, 1.05]);

  // Ch 03: Context chips fade/unblur in around the assembled outfit
  const contextOpacity = useTransform(progress, [0.38, 0.46, 0.58, 0.65], [0, 1, 1, 0]);
  const contextY = useTransform(progress, [0.38, 0.46, 0.65], [18, 0, -14]);

  // Ch 04: Smart Buy candidate tote descends from above & seals with clarity badge
  const smartBuyY = useTransform(progress, [0.58, 0.68, 0.78, 0.85], [-260, -8, -8, -180]);
  const smartBuyOpacity = useTransform(progress, [0.59, 0.66, 0.78, 0.84], [0, 1, 1, 0]);

  // Ch 05: Climax botanical pedestal glides up from bottom + festive saree centerpiece fans open
  const pedestalY = useTransform(progress, [0.78, 0.9], [160, 0]);
  const pedestalOpacity = useTransform(progress, [0.79, 0.88], [0, 1]);
  const sareeScale = useTransform(progress, [0.8, 0.92], [0.85, 1.06]);
  const sareeOpacity = useTransform(progress, [0.8, 0.88], [0, 1]);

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
          className="relative flex h-[280px] w-[260px] items-center justify-center sm:h-[360px] sm:w-[340px] lg:h-[400px] lg:w-[400px]"
        >
          {/* Soft elliptical floor shadow */}
          <div
            aria-hidden="true"
            className="absolute -bottom-8 h-9 w-[72%] rounded-full bg-[#131d16]/30 blur-xl"
          />

          {/* Chapter 05 Climax Pedestal rising from below */}
          <motion.div
            aria-hidden="true"
            style={
              reduced
                ? { opacity: 0 }
                : { y: pedestalY, opacity: pedestalOpacity }
            }
            className="absolute -bottom-3 h-20 w-[86%] rounded-2xl border border-[#dce6d9]/25 bg-gradient-to-b from-[#334b39] to-[#1e2d23] shadow-2xl"
          />

          {/* Base Closet Tray (visible underneath once folio cover lifts) */}
          <div className="relative h-[220px] w-[210px] rounded-2xl border border-[#dce6d9]/50 bg-[#f6f4ec]/95 p-3 shadow-[0_28px_60px_-18px_rgba(18,28,21,0.38)] sm:h-[268px] sm:w-[258px]">
            <div className="flex items-center justify-between border-b border-[#d9dfd4] pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#506053]">
              <span>STYLO CLOSET</span>
              <span className="text-[var(--tomato)]">0{activeIndex + 1} / 05</span>
            </div>

            {/* Layered Garment Cards inside/expanding out of the closet */}
            <div className="relative mt-2 flex h-[168px] items-center justify-center sm:h-[212px]">
              {/* Left card: Ivory Linen Shirt */}
              <motion.div
                style={
                  reduced
                    ? undefined
                    : { x: shirtX, y: shirtY, rotate: shirtRotate }
                }
                className="absolute h-28 w-24 overflow-hidden rounded-xl border border-[#d9dfd4] bg-[#fdfcf8] shadow-md sm:h-36 sm:w-32"
              >
                <Image
                  src="/images/wardrobe/ivory-linen-shirt.svg"
                  alt="Ivory Linen Shirt"
                  fill
                  sizes="140px"
                  className="object-cover"
                />
              </motion.div>

              {/* Right card: Black Cotton Kurti */}
              <motion.div
                style={
                  reduced
                    ? undefined
                    : { x: kurtiX, y: kurtiY, rotate: kurtiRotate }
                }
                className="absolute h-28 w-24 overflow-hidden rounded-xl border border-[#d9dfd4] bg-[#fdfcf8] shadow-md sm:h-36 sm:w-32"
              >
                <Image
                  src="/images/wardrobe/black-kurti.svg"
                  alt="Black Cotton Kurti"
                  fill
                  sizes="140px"
                  className="object-cover"
                />
              </motion.div>

              {/* Bottom anchor card: Indigo Straight Jeans */}
              <motion.div
                style={
                  reduced ? undefined : { y: bottomY, scale: bottomScale }
                }
                className="absolute h-28 w-28 overflow-hidden rounded-xl border border-[#6b836c]/40 bg-[#fdfcf8] shadow-lg sm:h-36 sm:w-36"
              >
                <Image
                  src="/images/wardrobe/indigo-straight-jeans.svg"
                  alt="Indigo Straight Jeans"
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </motion.div>

              {/* Ch 05 Climax Center Card: Pastel Blush Linen Saree */}
              <motion.div
                style={
                  reduced
                    ? { opacity: 0 }
                    : { scale: sareeScale, opacity: sareeOpacity }
                }
                className="absolute z-10 h-32 w-28 overflow-hidden rounded-xl border-2 border-[var(--tomato)]/80 bg-[#fdfcf8] shadow-2xl sm:h-40 sm:w-36"
              >
                <Image
                  src="/images/wardrobe/pastel-saree.svg"
                  alt="Pastel Blush Linen Saree"
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </motion.div>
            </div>

            {/* Ch 03 Floating Context Chips */}
            <motion.div
              style={
                reduced
                  ? { opacity: 0 }
                  : { opacity: contextOpacity, y: contextY }
              }
              className="pointer-events-none absolute -bottom-6 inset-x-0 flex justify-center gap-1.5"
            >
              <span className="inline-flex items-center gap-1 rounded-full border border-[#26382b]/20 bg-[#26382b] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#f6f4ec] shadow-md">
                <Sparkles className="h-2.5 w-2.5 text-[var(--tomato)]" />
                100% Owned
              </span>
              <span className="inline-flex items-center rounded-full border border-[#d9dfd4] bg-[#fdfcf8] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1e2a21] shadow-md">
                College · Linen
              </span>
            </motion.div>

            {/* Ch 04 Smart Buy Candidate Card descending from top */}
            <motion.div
              style={
                reduced
                  ? { opacity: 0 }
                  : { y: smartBuyY, opacity: smartBuyOpacity }
              }
              className="absolute inset-x-3 top-6 z-20 overflow-hidden rounded-xl border border-[#dce6d9] bg-[#fdfcf8] p-2.5 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#d9dfd4]">
                  <Image
                    src="/images/wardrobe/product-tote.svg"
                    alt="Smart Buy candidate tote"
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--tomato)]">
                    SMART BUY CHECK
                  </p>
                  <p className="truncate text-xs font-semibold text-[#1e2a21]">
                    Structured Tan Tote
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[#235334]">
                    <Check className="h-3 w-3" />0 duplicates · +5 outfits
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Ch 01 Lookbook Folio Cover (lifts away upward on scroll!) */}
            <motion.div
              style={
                reduced
                  ? undefined
                  : { y: lidY, opacity: lidOpacity }
              }
              className="absolute inset-0 z-30 flex flex-col justify-between rounded-2xl border border-[#9ab099]/40 bg-gradient-to-br from-[#2b3f30] via-[#243629] to-[#1b291f] p-5 text-[#f6f4ec] shadow-2xl"
            >
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-[#dce6d9]/80">
                <span>EDITION 01</span>
                <span>STYLE DNA</span>
              </div>

              <div className="space-y-1 text-center">
                <p className="font-editorial text-4xl font-medium tracking-tight text-[#f6f4ec] sm:text-5xl">
                  stylo.
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#dce6d9]/75">
                  WARDROBE · LIFESTYLE · STYLIST
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#dce6d9]/20 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#f6f4ec]" />
                  <span className="h-3 w-3 rounded-full bg-[#6b836c]" />
                  <span className="h-3 w-3 rounded-full bg-[#dce6d9]" />
                  <span className="h-3 w-3 rounded-full bg-[var(--tomato)]" />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#dce6d9]/75">
                  SCROLL ↓
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Bottom-right floating 3D inspect utility button (Salterne signature detail) */}
      <button
        type="button"
        onClick={() => setInspectMode((v) => !v)}
        aria-pressed={inspectMode}
        title={inspectMode ? "Exit 3D inspect mode" : "Inspect lookbook in 3D"}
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
