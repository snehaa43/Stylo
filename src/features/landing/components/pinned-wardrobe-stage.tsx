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
  "01 · WHITE CREW-NECK T-SHIRT",
  "02 · + WIDE-LEG JEANS & BELT",
  "03 · + ESPRESSO CARDIGAN & NECKLACE",
  "04 · + LEATHER BAG & TAUPE SNEAKERS",
  "05 · COMPLETE STYLED LOOK",
] as const;

/**
 * Desktop sticky centerpiece stage that assembles the user's exact final outfit
 * garment-by-garment across all 5 scroll chapters:
 *   01 -> White crew-neck t-shirt floats centered
 *   02 -> Wide-leg medium-wash jeans glide up + espresso leather belt snaps onto waist
 *   03 -> Chunky dark chocolate ribbed cardigan sweeps over tee + silver butterfly necklace settles at neckline
 *   04 -> Chocolate leather shoulder bag glides onto shoulder + cream & taupe suede sneakers tuck beneath denim cuffs
 *   05 -> Seamless cross-resolve into the exact uploaded final outfit cutout over a subtle oxblood & brass glow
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
    [-2.2, -0.7, 0.9, -0.8, 0, 0]
  );
  const stageScale = useTransform(
    progress,
    [0, 0.2, 0.45, 0.75, 0.94, 1],
    [1.03, 0.99, 0.99, 0.99, 1.03, 1.03]
  );

  // Ch 01 -> 02: White crew-neck t-shirt begins centered & hero-scaled, then settles into upper torso
  const topY = useTransform(progress, [0, 0.12, 0.24], [145, 118, 0]);
  const topScale = useTransform(progress, [0, 0.12, 0.24], [1.55, 1.42, 1]);

  // Ch 02: Wide-leg medium-wash jeans glide smoothly up beneath the t-shirt
  const jeansY = useTransform(progress, [0.13, 0.25], [220, 0]);
  const jeansOpacity = useTransform(progress, [0.13, 0.22], [0, 1]);

  // Ch 02: Espresso leather belt snaps cleanly onto the jeans waistband
  const beltScale = useTransform(progress, [0.16, 0.23], [0.72, 1]);
  const beltOpacity = useTransform(progress, [0.16, 0.23], [0, 1]);

  // Ch 03: Chunky espresso ribbed cardigan sweeps down over the tank (open front reveals tank)
  const cardiganY = useTransform(progress, [0.34, 0.47], [-210, 0]);
  const cardiganOpacity = useTransform(progress, [0.35, 0.45], [0, 1]);
  const cardiganScale = useTransform(progress, [0.34, 0.47], [1.08, 1]);

  // Ch 03: Dainty silver butterfly pendant necklace settles gently at collarbone
  const necklaceY = useTransform(progress, [0.38, 0.48], [-55, 0]);
  const necklaceOpacity = useTransform(progress, [0.39, 0.48], [0, 1]);

  // Ch 04: Chocolate leather shoulder bag glides smoothly onto right shoulder
  const bagX = useTransform(progress, [0.56, 0.68], [95, 0]);
  const bagOpacity = useTransform(progress, [0.57, 0.67], [0, 1]);

  // Ch 04: Cream & taupe suede sneakers glide smoothly beneath the palazzo denim cuffs
  const sneakersY = useTransform(progress, [0.56, 0.68], [115, 0]);
  const sneakersOpacity = useTransform(progress, [0.57, 0.67], [0, 1]);

  // Ch 05: Seamless cross-resolve from assembled individual pieces into exact final outfit cutout
  const assembledOpacity = useTransform(progress, [0.78, 0.87], [1, 0]);
  const finalOutfitOpacity = useTransform(progress, [0.78, 0.87], [0, 1]);

  // Ch 05: Subtle editorial oxblood & antique brass radial spotlight
  const auraOpacity = useTransform(progress, [0.78, 0.9], [0, 1]);
  const auraScale = useTransform(progress, [0.78, 0.94], [0.85, 1.05]);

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
          className="relative h-[550px] w-[340px] xl:h-[590px] xl:w-[370px]"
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

          {/* Soft floor shadow beneath the outfit */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-8 w-[58%] -translate-x-1/2 rounded-full bg-black/30 blur-xl"
          />

          {/* ==============================================================
              INDIVIDUAL ASSEMBLING GARMENT LAYERS (Chapters 01 -> 04)
              ============================================================== */}
          <motion.div
            style={reduced ? { opacity: 0 } : { opacity: assembledOpacity }}
            className="absolute inset-0"
          >
            {/* LAYER 0 (Ch 04, tucked behind denim hems): Cream & Taupe Suede Sneakers */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: sneakersY, opacity: sneakersOpacity }
              }
              className="absolute left-1/2 top-[82.8%] z-[5] h-[12.5%] w-[38%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/sneakers-taupe.png"
                alt="Cream leather and warm taupe suede low-top sneakers"
                fill
                sizes="140px"
                className="object-contain drop-shadow-[0_12px_16px_rgba(12,10,10,0.42)]"
              />
            </motion.div>

            {/* LAYER 1 (Ch 02): High-Waisted Wide-Leg Medium-Wash Jeans */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: jeansY, opacity: jeansOpacity }
              }
              className="absolute left-1/2 top-[28.8%] z-10 h-[60%] w-[56%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/jeans-wide.png"
                alt="High-waisted wide-leg medium-wash blue denim jeans"
                fill
                sizes="230px"
                priority
                className="object-contain drop-shadow-[0_22px_28px_rgba(12,10,10,0.34)]"
              />
            </motion.div>

            {/* LAYER 2 (Ch 01 — HERO BASE GARMENT): White Crew-Neck T-Shirt */}
            <motion.div
              style={
                reduced
                  ? undefined
                  : { y: topY, scale: topScale }
              }
              className="absolute left-1/2 top-[5.5%] z-20 h-[28.5%] w-[50%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/tshirt.png"
                alt="White crew-neck cotton t-shirt"
                fill
                sizes="220px"
                priority
                className="object-contain drop-shadow-[0_16px_24px_rgba(24,18,14,0.2)]"
              />
            </motion.div>

            {/* LAYER 3 (Ch 02): Espresso Leather Belt with Antique Brass Buckle */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { scale: beltScale, opacity: beltOpacity }
              }
              className="absolute left-1/2 top-[30.8%] z-30 h-[4.6%] w-[28%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/belt.png"
                alt="Espresso leather belt with antique brass buckle"
                fill
                sizes="120px"
                className="object-contain drop-shadow-[0_8px_14px_rgba(12,10,10,0.42)]"
              />
            </motion.div>

            {/* LAYER 4 (Ch 03): Chunky Dark Chocolate Ribbed Cropped Cardigan (open front) */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: cardiganY, opacity: cardiganOpacity, scale: cardiganScale }
              }
              className="absolute left-1/2 top-[2.5%] z-40 h-[39%] w-[74%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/cardigan.png"
                alt="Chunky dark chocolate brown ribbed knit cropped cardigan"
                fill
                sizes="280px"
                className="object-contain drop-shadow-[0_22px_30px_rgba(10,8,8,0.45)]"
              />
            </motion.div>

            {/* LAYER 5 (Ch 03): Dainty Silver Butterfly Pendant Necklace */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { y: necklaceY, opacity: necklaceOpacity }
              }
              className="absolute left-1/2 top-[10.2%] z-[45] h-[7.5%] w-[10.5%] -translate-x-1/2"
            >
              <Image
                src="/images/landing/necklace.png"
                alt="Dainty silver chain necklace with butterfly pendant"
                fill
                sizes="60px"
                className="object-contain drop-shadow-[0_4px_6px_rgba(10,8,8,0.35)]"
              />
            </motion.div>

            {/* LAYER 6 (Ch 04): Dark Chocolate Smooth Leather Shoulder Bag */}
            <motion.div
              style={
                reduced
                  ? { opacity: 1 }
                  : { x: bagX, opacity: bagOpacity }
              }
              className="absolute left-[55.5%] top-[6.5%] z-[48] h-[23%] w-[24%]"
            >
              <Image
                src="/images/landing/bag.png"
                alt="Dark chocolate smooth leather shoulder bag with brass buckle"
                fill
                sizes="110px"
                className="object-contain drop-shadow-[0_14px_20px_rgba(10,8,8,0.48)]"
              />
            </motion.div>
          </motion.div>

          {/* ==============================================================
              EXACT FINAL OUTFIT RESOLUTION (Chapter 05 & Reduced Motion)
              ============================================================== */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { opacity: finalOutfitOpacity }
            }
            className="absolute left-1/2 top-[3.5%] z-50 h-[92%] w-[82%] -translate-x-1/2"
          >
            <Image
              src="/images/landing/outfit-final.png"
              alt="Complete styled outfit with white t-shirt, wide-leg blue jeans, espresso belt, chunky chocolate cardigan, silver butterfly necklace, brown leather shoulder bag, and cream taupe sneakers"
              fill
              sizes="320px"
              priority
              className="object-contain drop-shadow-[0_26px_36px_rgba(8,6,6,0.52)]"
            />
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
    <div className="relative mx-auto my-6 h-[320px] w-[240px] sm:h-[360px] sm:w-[270px] lg:hidden">
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-1/2 h-6 w-[56%] -translate-x-1/2 rounded-full bg-black/25 blur-lg"
      />

      {stage === 4 ? (
        <div className="absolute left-1/2 top-[3.5%] z-30 h-[92%] w-[82%] -translate-x-1/2">
          <Image
            src="/images/landing/outfit-final.png"
            alt="Complete styled outfit"
            fill
            sizes="220px"
            className="object-contain drop-shadow-[0_18px_26px_rgba(8,6,6,0.45)]"
          />
        </div>
      ) : (
        <>
          {stage >= 3 ? (
            <div className="absolute left-1/2 top-[82.8%] z-[5] h-[12.5%] w-[38%] -translate-x-1/2">
              <Image
                src="/images/landing/sneakers-taupe.png"
                alt="Cream and taupe suede sneakers"
                fill
                sizes="100px"
                className="object-contain drop-shadow-md"
              />
            </div>
          ) : null}

          {stage >= 1 ? (
            <div className="absolute left-1/2 top-[28.8%] z-10 h-[60%] w-[56%] -translate-x-1/2">
              <Image
                src="/images/landing/jeans-wide.png"
                alt="High-waisted wide-leg blue denim jeans"
                fill
                sizes="160px"
                className="object-contain drop-shadow-[0_14px_20px_rgba(12,10,10,0.3)]"
              />
            </div>
          ) : null}

          <div
            className={cn(
              "absolute left-1/2 z-20 -translate-x-1/2",
              stage === 0 ? "top-[18%] h-[52%] w-[72%]" : "top-[5.5%] h-[28.5%] w-[50%]"
            )}
          >
            <Image
              src="/images/landing/tshirt.png"
              alt="White crew-neck t-shirt"
              fill
              sizes="170px"
              className="object-contain drop-shadow-[0_14px_20px_rgba(24,18,14,0.2)]"
            />
          </div>

          {stage >= 1 ? (
            <div className="absolute left-1/2 top-[30.8%] z-30 h-[4.6%] w-[28%] -translate-x-1/2">
              <Image
                src="/images/landing/belt.png"
                alt="Espresso leather belt"
                fill
                sizes="80px"
                className="object-contain drop-shadow-md"
              />
            </div>
          ) : null}

          {stage >= 2 ? (
            <>
              <div className="absolute left-1/2 top-[2.5%] z-40 h-[39%] w-[74%] -translate-x-1/2">
                <Image
                  src="/images/landing/cardigan.png"
                  alt="Chunky dark chocolate ribbed cardigan"
                  fill
                  sizes="190px"
                  className="object-contain drop-shadow-[0_18px_24px_rgba(10,8,8,0.4)]"
                />
              </div>
              <div className="absolute left-1/2 top-[10.2%] z-[45] h-[7.5%] w-[10.5%] -translate-x-1/2">
                <Image
                  src="/images/landing/necklace.png"
                  alt="Silver butterfly pendant necklace"
                  fill
                  sizes="40px"
                  className="object-contain drop-shadow-sm"
                />
              </div>
            </>
          ) : null}

          {stage >= 3 ? (
            <div className="absolute left-[55.5%] top-[6.5%] z-[48] h-[23%] w-[24%]">
              <Image
                src="/images/landing/bag.png"
                alt="Chocolate brown leather shoulder bag"
                fill
                sizes="80px"
                className="object-contain drop-shadow-md"
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
