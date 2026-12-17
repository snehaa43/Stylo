"use client";

import { useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Box } from "lucide-react";
import { cn } from "@/utils/cn";

interface PinnedWardrobeStageProps {
  progress: MotionValue<number>;
  activeIndex: number;
  isDarkTheme: boolean;
}

const STAGE_CAPTIONS = [
  "01 · WHITE LINEN SHIRT",
  "02 · + WIDE-LEG INDIGO JEANS & BELT",
  "03 · + ESPRESSO LEATHER JACKET",
  "04 · + CREAM & BURGUNDY SAMBAS",
  "05 · COMPLETE STYLED LOOK",
] as const;

/**
 * Desktop sticky centerpiece stage using the user's 5 real studio cutouts:
 *   01 -> White Linen Shirt floats cleanly centered
 *   02 -> Wide-Leg Indigo Jeans glide up beneath shirt + Espresso Leather Belt snaps on waist
 *   03 -> Espresso Leather Jacket sweeps down to layer over the shirt
 *   04 -> Cream & Burgundy Samba Sneakers glide into place below trouser cuffs
 *   05 -> Warm espresso-brass pedestal glow rises as the complete 5-piece outfit elevates
 *
 * Lives strictly inside the unobstructed center runway lane on `lg+` so text in
 * the left and right columns NEVER collides with the outfit.
 */
export function PinnedWardrobeStage({
  progress,
  activeIndex,
  isDarkTheme,
}: PinnedWardrobeStageProps) {
  const reduced = useReducedMotion();
  const [inspectMode, setInspectMode] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Gentle organic breathing rotation across the 5 chapters
  const stageRotateZ = useTransform(
    progress,
    [0, 0.22, 0.48, 0.72, 0.92, 1],
    [-2.5, -0.8, 1, -1, 0, 0]
  );
  const stageScale = useTransform(
    progress,
    [0, 0.2, 0.45, 0.75, 0.95, 1],
    [1.04, 0.98, 0.98, 0.98, 1.03, 1.03]
  );

  // Ch 01 -> 02: Shirt begins centered, then smoothly rises to upper torso position
  const shirtY = useTransform(progress, [0, 0.14, 0.26], [115, 95, 0]);
  const shirtScale = useTransform(progress, [0, 0.14, 0.26], [1.22, 1.16, 1]);

  // Ch 02: Wide-leg jeans glide smoothly up from below to tuck under shirt hem
  const jeansY = useTransform(progress, [0.14, 0.28], [210, 0]);
  const jeansOpacity = useTransform(progress, [0.14, 0.24], [0, 1]);

  // Ch 02: Espresso leather belt snaps cleanly onto the jeans waistband (100% opaque by Ch 02)
  const beltScale = useTransform(progress, [0.16, 0.23], [0.65, 1]);
  const beltOpacity = useTransform(progress, [0.16, 0.23], [0, 1]);

  // Ch 03: Espresso brown leather jacket sweeps down cleanly over the white linen shirt
  const jacketY = useTransform(progress, [0.36, 0.5], [-230, 0]);
  const jacketOpacity = useTransform(progress, [0.37, 0.48], [0, 1]);
  const jacketScale = useTransform(progress, [0.36, 0.5], [1.08, 1]);

  // Ch 04: Cream & burgundy Adidas Samba sneakers glide smoothly into place below the denim cuffs
  const sneakersY = useTransform(progress, [0.58, 0.72], [140, 0]);
  const sneakersOpacity = useTransform(progress, [0.59, 0.7], [0, 1]);

  // Ch 05: Warm editorial pedestal & subtle champagne/burgundy sparkle aura
  const auraOpacity = useTransform(progress, [0.8, 0.92], [0, 1]);
  const auraScale = useTransform(progress, [0.8, 0.95], [0.85, 1.05]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!inspectMode || reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 14, ry: nx * 18 });
  }

  return (
    <>
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        className={cn(
          "sticky top-0 z-20 hidden h-screen w-full items-center justify-center overflow-hidden pt-16 lg:flex",
          inspectMode ? "pointer-events-auto cursor-grab" : "pointer-events-none"
        )}
      >
        <motion.div
          style={
            reduced
              ? undefined
              : {
                  rotateZ: stageRotateZ,
                  scale: stageScale,
                }
          }
          animate={
            inspectMode && !reduced
              ? { rotateX: tilt.rx, rotateY: tilt.ry }
              : { rotateX: 0, rotateY: 0 }
          }
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="relative h-[540px] w-[340px] xl:h-[580px] xl:w-[370px]"
        >
          {/* Ch 05 subtle editorial oxblood & brass radial spotlight */}
          <motion.div
            aria-hidden="true"
            style={
              reduced
                ? { opacity: 0 }
                : { opacity: auraOpacity, scale: auraScale }
            }
            className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(155,35,53,0.28)_0%,rgba(200,162,106,0.12)_45%,transparent_72%)] blur-2xl"
          />

          {/* Soft floor shadow beneath the sneakers / outfit */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-1/2 h-8 w-[64%] -translate-x-1/2 rounded-full bg-black/30 blur-xl"
          />

          {/* LAYER 1 (Ch 02): Wide-Leg Vintage Indigo Jeans */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { y: jeansY, opacity: jeansOpacity }
            }
            className="absolute left-1/2 top-[34%] z-10 h-[52%] w-[60%] -translate-x-1/2"
          >
            <Image
              src="/images/landing/jeans.png"
              alt="Wide-leg vintage washed indigo jeans"
              fill
              sizes="240px"
              priority
              className="object-contain drop-shadow-[0_22px_28px_rgba(12,10,10,0.34)]"
            />
          </motion.div>

          {/* LAYER 2 (Ch 01 — HERO BASE GARMENT): Crisp White Linen Shirt */}
          <motion.div
            style={
              reduced
                ? undefined
                : { y: shirtY, scale: shirtScale }
            }
            className="absolute left-1/2 top-[5%] z-20 h-[37%] w-[64%] -translate-x-1/2"
          >
            <Image
              src="/images/landing/shirt.png"
              alt="Crisp white linen shirt"
              fill
              sizes="260px"
              priority
              className="object-contain drop-shadow-[0_18px_26px_rgba(24,18,14,0.24)]"
            />
          </motion.div>

          {/* LAYER 3 (Ch 02): Espresso Leather Belt with Antique Brass Buckle */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { scale: beltScale, opacity: beltOpacity }
            }
            className="absolute left-1/2 top-[35.5%] z-30 h-[9.2%] w-[38%] -translate-x-1/2"
          >
            <Image
              src="/images/landing/belt.png"
              alt="Espresso leather belt with antique brass buckle"
              fill
              sizes="160px"
              className="object-contain drop-shadow-[0_10px_16px_rgba(12,10,10,0.4)]"
            />
          </motion.div>

          {/* LAYER 4 (Ch 03): Rich Espresso Brown Leather Jacket draped over shirt (open front reveals shirt) */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { y: jacketY, opacity: jacketOpacity, scale: jacketScale }
            }
            className="absolute left-1/2 top-[3.5%] z-40 h-[39%] w-[76%] -translate-x-1/2"
          >
            <Image
              src="/images/landing/jacket.png"
              alt="Rich espresso brown leather jacket"
              fill
              sizes="310px"
              className="object-contain drop-shadow-[0_24px_32px_rgba(10,8,8,0.45)]"
            />
          </motion.div>

          {/* LAYER 5 (Ch 04): Cream & Burgundy Adidas Samba Sneakers (paired left & right) */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { y: sneakersY, opacity: sneakersOpacity }
            }
            className="absolute bottom-[3.5%] left-1/2 z-30 flex h-[17%] w-[62%] -translate-x-1/2 items-center justify-center gap-2"
          >
            <div className="relative h-full w-1/2 -rotate-6">
              <Image
                src="/images/landing/sneaker.png"
                alt="Cream and burgundy Samba sneaker left"
                fill
                sizes="120px"
                className="object-contain drop-shadow-[0_14px_18px_rgba(12,10,10,0.45)]"
              />
            </div>
            <div className="relative h-full w-1/2 rotate-6 -scale-x-100">
              <Image
                src="/images/landing/sneaker.png"
                alt="Cream and burgundy Samba sneaker right"
                fill
                sizes="120px"
                className="object-contain drop-shadow-[0_14px_18px_rgba(12,10,10,0.45)]"
              />
            </div>
          </motion.div>

          {/* Subtle aligned caption directly underneath the outfit */}
          <div className="pointer-events-none absolute -bottom-5 inset-x-0 text-center">
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300",
                isDarkTheme ? "text-[#c8a26a]/90" : "text-[#665850]"
              )}
            >
              {STAGE_CAPTIONS[activeIndex]}
            </span>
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
          "fixed bottom-5 right-5 z-40 hidden h-10 w-10 items-center justify-center rounded-full border shadow-lg transition-all duration-200 lg:inline-flex cursor-pointer",
          inspectMode
            ? "border-[var(--cta)] bg-[var(--cta)] text-[var(--cta-foreground)]"
            : isDarkTheme
              ? "border-[#faf7f2]/25 bg-[#1a1113]/85 text-[#faf7f2] hover:border-[#c8a26a]"
              : "border-[#231814]/20 bg-[#fffdfa]/95 text-[#1f1714] hover:border-[#9b2335]"
        )}
      >
        <Box className="h-4 w-4" aria-hidden="true" />
      </button>
    </>
  );
}

/**
 * Clean inline mobile/tablet outfit stage (shown below `lg`) so every chapter
 * pairs its headline, real-photo outfit build-up, and CTA with zero overlap.
 */
export function MobileOutfitPreview({ stage }: { stage: 0 | 1 | 2 | 3 | 4 }) {
  return (
    <div className="relative mx-auto my-6 h-[290px] w-[240px] sm:h-[340px] sm:w-[270px] lg:hidden">
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-1/2 h-6 w-[60%] -translate-x-1/2 rounded-full bg-black/25 blur-lg"
      />

      {stage >= 1 ? (
        <div className="absolute left-1/2 top-[34%] z-10 h-[52%] w-[60%] -translate-x-1/2">
          <Image
            src="/images/landing/jeans.png"
            alt="Wide-leg vintage washed indigo jeans"
            fill
            sizes="180px"
            className="object-contain drop-shadow-[0_14px_20px_rgba(12,10,10,0.3)]"
          />
        </div>
      ) : null}

      <div
        className={cn(
          "absolute left-1/2 z-20 -translate-x-1/2",
          stage === 0 ? "top-[16%] h-[68%] w-[82%]" : "top-[5%] h-[37%] w-[64%]"
        )}
      >
        <Image
          src="/images/landing/shirt.png"
          alt="Crisp white linen shirt"
          fill
          sizes="200px"
          className="object-contain drop-shadow-[0_14px_20px_rgba(24,18,14,0.22)]"
        />
      </div>

      {stage >= 1 ? (
        <div className="absolute left-1/2 top-[35.5%] z-30 h-[9.2%] w-[38%] -translate-x-1/2">
          <Image
            src="/images/landing/belt.png"
            alt="Espresso leather belt"
            fill
            sizes="110px"
            className="object-contain drop-shadow-md"
          />
        </div>
      ) : null}

      {stage >= 2 ? (
        <div className="absolute left-1/2 top-[3.5%] z-40 h-[39%] w-[76%] -translate-x-1/2">
          <Image
            src="/images/landing/jacket.png"
            alt="Espresso brown leather jacket"
            fill
            sizes="220px"
            className="object-contain drop-shadow-[0_18px_24px_rgba(10,8,8,0.4)]"
          />
        </div>
      ) : null}

      {stage >= 3 ? (
        <div className="absolute bottom-[3%] left-1/2 z-30 flex h-[17%] w-[62%] -translate-x-1/2 items-center justify-center gap-1.5">
          <div className="relative h-full w-1/2 -rotate-6">
            <Image
              src="/images/landing/sneaker.png"
              alt="Cream and burgundy Samba sneaker"
              fill
              sizes="90px"
              className="object-contain drop-shadow-md"
            />
          </div>
          <div className="relative h-full w-1/2 rotate-6 -scale-x-100">
            <Image
              src="/images/landing/sneaker.png"
              alt="Cream and burgundy Samba sneaker"
              fill
              sizes="90px"
              className="object-contain drop-shadow-md"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
