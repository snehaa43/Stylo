"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUp, ChevronDown } from "lucide-react";

interface WalkInWardrobeHeroProps {
  isAuthenticated?: boolean;
}

/**
 * Scrolltide "House"-inspired walk-in wardrobe hero:
 *  - Full-bleed sticky 100vh cinema inside a 540vh scroll track
 *  - 0% -> 30%: Establish outside the warm walnut doorway of the 2700K-lit walk-in closet;
 *               left-aligned hero copy + bottom "SCROLL TO BEGIN" fade out early.
 *  - 22% -> 58%: Seamless 1-point-perspective dolly straight down the walk-in wardrobe aisle
 *                with a single bottom frosted pill "STEP INSIDE".
 *  - 54% -> 88%: Camera glides toward the glowing styling alcove as the closet racks softly
 *                rack-focus into warm bokeh while the 7 individual pieces of the outfit glide
 *                off the racks & shelves and assemble dead-center, resolving seamlessly into
 *                the exact uploaded final outfit cutout (`outfit-final.png`).
 *  - 84% -> 98%: Centered arrival reveal "YOUR LOOK IS READY / Styled For Today".
 *  - 100%+: Sticky viewport unpins cleanly into the deep obsidian (#070606) closing CTA band
 *           with a smooth "Scroll Back Up" rewind button.
 */
export function WalkInWardrobeHero({
  isAuthenticated = false,
}: WalkInWardrobeHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  // ---------------------------------------------------------------------------
  // 1. CONTINUOUS 1-POINT-PERSPECTIVE CAMERA DOLLY THROUGH THE WALK-IN WARDROBE
  // ---------------------------------------------------------------------------
  // Frame 1: Outside the warm walnut doorway -> pushes straight through the threshold
  const doorwayScale = useTransform(smoothProgress, [0, 0.34], [1.0, 1.48]);
  const doorwayOpacity = useTransform(smoothProgress, [0, 0.22, 0.34], [1, 1, 0]);

  // Frame 2: Inside the walk-in wardrobe aisle -> glides deeper toward the glowing back niche
  const insideOpacity = useTransform(smoothProgress, [0.18, 0.32, 1], [0, 1, 1]);
  const insideScale = useTransform(
    smoothProgress,
    [0.18, 0.32, 0.62, 0.96],
    [0.92, 1.0, 1.46, 1.72]
  );

  // Soft optical rack-focus & warm 2700K golden spotlight as we reach the styling sanctuary
  const bokehScrimOpacity = useTransform(smoothProgress, [0.5, 0.68], [0, 1]);
  const spotlightOpacity = useTransform(smoothProgress, [0.56, 0.78], [0, 1]);

  // ---------------------------------------------------------------------------
  // 2. TIMED EDITORIAL OVERLAYS (Exact Scrolltide House cadence)
  // ---------------------------------------------------------------------------
  // Opening left-aligned hero block fades out cleanly early so visuals go unobstructed
  const heroCopyOpacity = useTransform(smoothProgress, [0, 0.11, 0.17], [1, 1, 0]);
  const heroCopyY = useTransform(smoothProgress, [0, 0.17], [0, -28]);

  // Bottom "SCROLL TO BEGIN" fades out immediately once scrolling begins
  const scrollPromptOpacity = useTransform(smoothProgress, [0, 0.08], [1, 0]);

  // Mid-journey frosted pill: "STEP INSIDE"
  const stepInsideOpacity = useTransform(
    smoothProgress,
    [0.27, 0.34, 0.47, 0.53],
    [0, 1, 1, 0]
  );
  const stepInsideY = useTransform(
    smoothProgress,
    [0.27, 0.34, 0.47, 0.53],
    [14, 0, 0, -10]
  );

  // Final arrival caption: fades in at arrival and fades out cleanly before unpinning behind header
  const arrivalOpacity = useTransform(
    smoothProgress,
    [0.83, 0.89, 0.96, 1.0],
    [0, 1, 1, 0]
  );
  const arrivalY = useTransform(smoothProgress, [0.83, 0.9], [16, 0]);

  // ---------------------------------------------------------------------------
  // 3. GARMENT-BY-GARMENT OUTFIT ASSEMBLY INSIDE THE WALK-IN CLOSET
  // ---------------------------------------------------------------------------
  // Stage A (54% -> 64%): Tank glides from left rail, wide-leg jeans glide up, belt snaps on waist
  const tankX = useTransform(smoothProgress, [0.53, 0.63], [-120, 0]);
  const tankOpacity = useTransform(smoothProgress, [0.53, 0.61], [0, 1]);

  const jeansY = useTransform(smoothProgress, [0.55, 0.65], [140, 0]);
  const jeansOpacity = useTransform(smoothProgress, [0.55, 0.63], [0, 1]);

  const beltScale = useTransform(smoothProgress, [0.59, 0.66], [0.65, 1]);
  const beltOpacity = useTransform(smoothProgress, [0.59, 0.65], [0, 1]);

  // Stage B (63% -> 73%): Chunky chocolate cardigan sweeps from right rack + silver butterfly necklace
  const cardiganX = useTransform(smoothProgress, [0.63, 0.73], [125, 0]);
  const cardiganY = useTransform(smoothProgress, [0.63, 0.73], [-35, 0]);
  const cardiganOpacity = useTransform(smoothProgress, [0.63, 0.71], [0, 1]);

  const necklaceY = useTransform(smoothProgress, [0.66, 0.74], [-40, 0]);
  const necklaceOpacity = useTransform(smoothProgress, [0.66, 0.73], [0, 1]);

  // Stage C (71% -> 80%): Leather shoulder bag glides from upper niche + taupe sneakers from lower cubby
  const bagX = useTransform(smoothProgress, [0.71, 0.8], [95, 0]);
  const bagY = useTransform(smoothProgress, [0.71, 0.8], [-30, 0]);
  const bagOpacity = useTransform(smoothProgress, [0.71, 0.78], [0, 1]);

  const sneakersY = useTransform(smoothProgress, [0.71, 0.8], [85, 0]);
  const sneakersOpacity = useTransform(smoothProgress, [0.71, 0.78], [0, 1]);

  // Stage D (79% -> 87%): Seamless cross-resolve into the exact uploaded complete outfit cutout
  const assembledOpacity = useTransform(smoothProgress, [0.79, 0.87], [1, 0]);
  const finalOutfitOpacity = useTransform(smoothProgress, [0.79, 0.87], [0, 1]);
  const outfitStageScale = useTransform(smoothProgress, [0.54, 0.86, 0.98], [0.95, 1.0, 1.03]);

  const primaryHref = isAuthenticated ? "/dashboard" : "/signup";

  function handleScrollBackUp() {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div className="relative w-full bg-[#070606] text-white">
      {/* =====================================================================
          STICKY WALK-IN WARDROBE CINEMA (540vh scroll track -> 100vh sticky)
          ===================================================================== */}
      <section
        ref={trackRef}
        aria-label="Walk-in wardrobe experience"
        className={reduced ? "relative min-h-screen w-full" : "relative h-[540vh] w-full"}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#070606]">
          {/* KEYFRAME 1: Walnut Doorway Establishing Shot */}
          <motion.div
            style={
              reduced
                ? { opacity: 0 }
                : {
                    scale: doorwayScale,
                    opacity: doorwayOpacity,
                    transformOrigin: "50% 48%",
                  }
            }
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-doorway.jpg"
              alt="Luxury warm-lit walk-in wardrobe doorway"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* KEYFRAME 2: Stepping Inside the Illuminated Walk-In Wardrobe */}
          <motion.div
            style={
              reduced
                ? { opacity: 1, scale: 1.12 }
                : {
                    scale: insideScale,
                    opacity: insideOpacity,
                    transformOrigin: "50% 46%",
                  }
            }
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-inside.jpg"
              alt="Inside the illuminated luxury walk-in wardrobe aisle"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* Optical shallow depth-of-field rack-focus backdrop when assembling the outfit */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 1 } : { opacity: bokehScrimOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#0b0806]/55 backdrop-blur-[7px]"
          />

          {/* Warm 2700K golden architectural alcove spotlight dead-center behind the outfit */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 1 } : { opacity: spotlightOpacity }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(235,214,178,0.28)_0%,rgba(196,158,106,0.12)_26%,rgba(7,6,6,0.68)_68%)]"
          />

          {/* Constant top dark scrim for crisp fixed transparent navigation */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/75 via-black/30 to-transparent"
          />

          {/* Constant soft bottom vignette for scroll cues & arrival headline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
          />

          {/* Left atmospheric scrim fading out with opening hero copy */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 0.7 } : { opacity: heroCopyOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/75 via-black/35 to-transparent sm:w-3/4 lg:w-3/5"
          />

          {/* =================================================================
              OPENING HERO COPY BLOCK (0% -> 14%, left-aligned like Scrolltide House)
              ================================================================= */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { opacity: heroCopyOpacity, y: heroCopyY }
            }
            className="pointer-events-none absolute inset-0 z-20 mx-auto flex max-w-7xl items-center px-6 sm:px-10 lg:px-14"
          >
            <div className="pointer-events-auto max-w-md translate-y-6 space-y-5">
              <div className="inline-flex items-center rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 backdrop-blur-md">
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBE1CC]">
                  Your Private Atelier
                </span>
              </div>

              <h1 className="font-sans text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]">
                A Walk-In Closet,
                <br />
                One Scroll Away
              </h1>

              <h2 className="text-sm font-medium leading-relaxed text-white/90 sm:text-base">
                Your wardrobe. Your lifestyle. Your personal stylist.
              </h2>

              <p className="max-w-sm text-sm leading-relaxed text-white/70">
                Step inside your digital wardrobe, layer the pieces you already
                own, and arrive dressed with effortless clarity.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center rounded-full bg-[#EBE1CC] px-6 py-3 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_12px_32px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0] hover:shadow-[0_14px_38px_-6px_rgba(235,225,204,0.6)]"
                >
                  {isAuthenticated ? "Open Dashboard" : "Create your account"}
                </Link>
                <Link
                  href="/features"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-black/30 px-5 py-3 text-xs font-medium tracking-wide text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10"
                >
                  Explore features
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Bottom-center "SCROLL TO BEGIN" cue (0% -> 8%) */}
          {!reduced ? (
            <motion.div
              style={{ opacity: scrollPromptOpacity }}
              className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-2 text-center"
            >
              <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-white/80">
                Scroll to begin
              </span>
              <ChevronDown
                className="h-4 w-4 animate-bounce text-white/75"
                aria-hidden="true"
              />
            </motion.div>
          ) : null}

          {/* Mid-journey bottom frosted pill: "STEP INSIDE" (27% -> 53%) */}
          {!reduced ? (
            <motion.div
              style={{ opacity: stepInsideOpacity, y: stepInsideY }}
              className="pointer-events-none absolute inset-x-0 bottom-12 z-20 flex justify-center"
            >
              <div className="rounded-full border border-white/15 bg-black/50 px-5 py-2 backdrop-blur-md">
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/95">
                  Step Inside
                </span>
              </div>
            </motion.div>
          ) : null}

          {/* =================================================================
              COMPLETE OUTFIT ASSEMBLY STAGE (Dead-center inside the walk-in closet)
              Positioned cleanly above the arrival caption with zero collision
              ================================================================= */}
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-20 pt-16 sm:pb-24">
            <motion.div
              style={reduced ? { scale: 1 } : { scale: outfitStageScale }}
              className="relative h-[62vh] max-h-[540px] min-h-[370px] w-[260px] sm:w-[310px] lg:w-[340px]"
            >
              {/* Soft floor shadow grounding the outfit */}
              <motion.div
                aria-hidden="true"
                style={reduced ? { opacity: 1 } : { opacity: jeansOpacity }}
                className="absolute bottom-2 left-1/2 h-7 w-[58%] -translate-x-1/2 rounded-full bg-black/55 blur-xl"
              />

              {/* Individual assembling garments gliding off the walk-in racks (53% -> 87%) */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: assembledOpacity }}
                className="absolute inset-0"
              >
                {/* Cream & Taupe Suede Sneakers (tucked behind denim cuffs) */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { y: sneakersY, opacity: sneakersOpacity }
                  }
                  className="absolute left-1/2 top-[83.5%] z-[5] h-[12%] w-[33%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/sneakers-taupe.png"
                    alt="Cream leather and warm taupe suede low-top sneakers"
                    fill
                    sizes="140px"
                    className="object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)]"
                  />
                </motion.div>

                {/* High-Waisted Wide-Leg Medium-Wash Blue Jeans */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { y: jeansY, opacity: jeansOpacity }
                  }
                  className="absolute left-1/2 top-[25%] z-10 h-[66.5%] w-[56%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/jeans-wide.png"
                    alt="High-waisted wide-leg medium-wash blue denim jeans"
                    fill
                    sizes="220px"
                    className="object-contain drop-shadow-[0_22px_30px_rgba(0,0,0,0.5)]"
                  />
                </motion.div>

                {/* White Ribbed Square-Neck Tank Top */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { x: tankX, opacity: tankOpacity }
                  }
                  className="absolute left-1/2 top-[7%] z-20 h-[20.5%] w-[32%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/tank.png"
                    alt="White fine-ribbed square-neck cropped tank top"
                    fill
                    sizes="160px"
                    className="object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.35)]"
                  />
                </motion.div>

                {/* Dark Espresso Leather Belt with Antique Brass Buckle */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { scale: beltScale, opacity: beltOpacity }
                  }
                  className="absolute left-1/2 top-[25.1%] z-30 h-[4.8%] w-[24.5%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/belt.png"
                    alt="Espresso leather belt with antique brass buckle"
                    fill
                    sizes="110px"
                    className="object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]"
                  />
                </motion.div>

                {/* Chunky Dark Chocolate Ribbed Cropped Cardigan */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : {
                          x: cardiganX,
                          y: cardiganY,
                          opacity: cardiganOpacity,
                        }
                  }
                  className="absolute left-1/2 top-[4%] z-40 h-[37.5%] w-[70%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/cardigan.png"
                    alt="Chunky dark chocolate brown ribbed knit cropped cardigan"
                    fill
                    sizes="260px"
                    className="object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)]"
                  />
                </motion.div>

                {/* Dainty Silver Butterfly Pendant Necklace */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { y: necklaceY, opacity: necklaceOpacity }
                  }
                  className="absolute left-1/2 top-[5.8%] z-[45] h-[8.5%] w-[11.5%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/necklace.png"
                    alt="Dainty silver chain necklace with butterfly pendant"
                    fill
                    sizes="60px"
                    className="object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
                  />
                </motion.div>

                {/* Dark Chocolate Smooth Leather Shoulder Bag */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : { x: bagX, y: bagY, opacity: bagOpacity }
                  }
                  className="absolute left-[54.5%] top-[4.8%] z-[48] h-[24.5%] w-[24%]"
                >
                  <Image
                    src="/images/landing/bag.png"
                    alt="Dark chocolate smooth leather shoulder bag with brass buckle"
                    fill
                    sizes="110px"
                    className="object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)]"
                  />
                </motion.div>
              </motion.div>

              {/* EXACT COMPLETE FINAL OUTFIT RESOLUTION (80% -> 100%) */}
              <motion.div
                style={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: finalOutfitOpacity }
                }
                className="absolute left-1/2 top-[4.5%] z-50 h-[90.5%] w-[78%] -translate-x-1/2"
              >
                <Image
                  src="/images/landing/outfit-final.png"
                  alt="Complete styled outfit assembled inside the walk-in wardrobe"
                  fill
                  priority
                  sizes="300px"
                  className="object-contain drop-shadow-[0_28px_42px_rgba(0,0,0,0.68)]"
                />
              </motion.div>
            </motion.div>
          </div>

          {/* =================================================================
              ARRIVAL OVERLAY (83% -> 98%, exact Scrolltide House arrival beat)
              ================================================================= */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { opacity: arrivalOpacity, y: arrivalY }
            }
            className="pointer-events-none absolute inset-x-0 bottom-7 z-30 flex flex-col items-center gap-1.5 px-6 text-center sm:bottom-9"
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#EBE1CC]/90">
              Your Look Is Ready
            </span>
            <p className="font-sans text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Styled For Today
            </p>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          POST-HERO OBSIDIAN CLOSING SECTION (Unpins naturally into #070606)
          ===================================================================== */}
      <section className="relative flex min-h-[82vh] items-center justify-center bg-[#070606] px-6 py-28 text-center">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-6">
          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBE1CC]">
              Stylo · Personal Fashion Companion
            </span>
          </div>

          <h2 className="font-sans text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]">
            The scroll ends here.
            <br />
            Your style doesn&apos;t have to.
          </h2>

          <p className="max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
            Style DNA, Digital Wardrobe, AI Stylist, Outfit Rescue, and Smart
            Buy — built strictly around the clothes you own.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            <Link
              href={primaryHref}
              className="inline-flex items-center justify-center rounded-full bg-[#EBE1CC] px-7 py-3.5 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_14px_38px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0] hover:shadow-[0_16px_42px_-6px_rgba(235,225,204,0.6)]"
            >
              {isAuthenticated ? "Enter Workspace" : "Start Free with Stylo"}
            </Link>

            <button
              type="button"
              onClick={handleScrollBackUp}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3.5 text-xs font-medium tracking-wide text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              Scroll Back Up
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
