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
 * Scrolltide "House"-inspired Walk-In Wardrobe Scroll Hero with 6 distinct camera POVs,
 * one garment added at each scroll stop, tailored editorial copy at every beat, and
 * final resolution into the exact complete styled outfit:
 *
 *  Stop 1 (00%–16%): Walnut Doorway Establishing POV — Hero intro + "SCROLL TO BEGIN"
 *  Stop 2 (17%–32%): Left Hanging Rail POV          — + White Ribbed Tank (Right copy)
 *  Stop 3 (33%–48%): Right Denim & Drawer POV       — + Wide-Leg Jeans & Belt (Left copy)
 *  Stop 4 (49%–64%): Upper Mirror & Knitwear POV    — + Chocolate Cardigan & Necklace (Right copy)
 *  Stop 5 (65%–80%): Back Bag Niche & Shoe Cubby POV— + Leather Bag & Taupe Sneakers (Left copy)
 *  Stop 6 (81%–99%): Mirror Sanctuary Arrival POV   — Seamless cross-resolve into `outfit-final.png`
 *  Unpin  (100%+)  : Deep Obsidian (#070606) Closing CTA + "Scroll Back Up" rewind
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
    stiffness: 105,
    damping: 26,
    mass: 0.45,
  });

  // ---------------------------------------------------------------------------
  // 1. MULTI-POV CAMERA CHOREOGRAPHY THROUGH THE WALK-IN WARDROBE
  // ---------------------------------------------------------------------------
  // Frame 1 (Walnut Doorway): Establishing view pushes through doorway threshold
  const doorwayScale = useTransform(smoothProgress, [0, 0.2], [1.0, 1.42]);
  const doorwayOpacity = useTransform(smoothProgress, [0, 0.13, 0.21], [1, 1, 0]);

  // Frame 2 (Inside Walk-In Wardrobe): Sweeps through 5 distinct architectural POVs:
  //   Stop 2 (0.24): Pan LEFT onto illuminated white/ivory hanging rail
  //   Stop 3 (0.40): Pan RIGHT & DOWN onto indigo denim rail & drawers
  //   Stop 4 (0.56): Pan UP & CENTER-RIGHT toward warm knitwear & backlit mirror
  //   Stop 5 (0.72): Zoom deep into BACK-LEFT illuminated leather-bag display niche
  //   Stop 6 (0.90): Pull smoothly to CENTERED mirror sanctuary for final look reveal
  const insideOpacity = useTransform(smoothProgress, [0.11, 0.2, 1], [0, 1, 1]);
  const insideScale = useTransform(
    smoothProgress,
    [0.12, 0.24, 0.4, 0.56, 0.72, 0.88, 1.0],
    [1.04, 1.54, 1.66, 1.48, 1.76, 1.44, 1.52]
  );
  const insideX = useTransform(
    smoothProgress,
    [0.12, 0.24, 0.4, 0.56, 0.72, 0.88, 1.0],
    ["0%", "17%", "-16%", "-6%", "11%", "0%", "0%"]
  );
  const insideY = useTransform(
    smoothProgress,
    [0.12, 0.24, 0.4, 0.56, 0.72, 0.88, 1.0],
    ["0%", "5%", "-9%", "10%", "-3%", "0%", "0%"]
  );
  const insideRotate = useTransform(
    smoothProgress,
    [0.12, 0.24, 0.4, 0.56, 0.72, 0.88],
    [0, -1.2, 1.2, -0.6, 0.9, 0]
  );

  // Subtle dark center contrast halo during Stops 2–5 (keeps closet POV sharp & legible)
  const midStageHaloOpacity = useTransform(
    smoothProgress,
    [0.15, 0.22, 0.76, 0.84],
    [0, 1, 1, 0]
  );

  // Shallow-depth-of-field bokeh & warm 2700K golden spotlight for Stop 6 finale
  const finaleBokehOpacity = useTransform(smoothProgress, [0.76, 0.85], [0, 1]);

  // ---------------------------------------------------------------------------
  // 2. TIMED EDITORIAL COPY BLOCKS (1 PER SCROLL POV)
  // ---------------------------------------------------------------------------
  // Stop 1: Doorway hero copy (0% -> 14%)
  const stop1Opacity = useTransform(smoothProgress, [0, 0.09, 0.14], [1, 1, 0]);
  const stop1Y = useTransform(smoothProgress, [0, 0.14], [0, -26]);
  const scrollPromptOpacity = useTransform(smoothProgress, [0, 0.07], [1, 0]);

  // Stop 2: Left Hanging Rail POV copy (Right column on desktop)
  const stop2Opacity = useTransform(
    smoothProgress,
    [0.16, 0.2, 0.28, 0.32],
    [0, 1, 1, 0]
  );
  const stop2Y = useTransform(
    smoothProgress,
    [0.16, 0.2, 0.28, 0.32],
    [22, 0, 0, -18]
  );

  // Stop 3: Right Denim & Drawers POV copy (Left column on desktop)
  const stop3Opacity = useTransform(
    smoothProgress,
    [0.32, 0.36, 0.44, 0.48],
    [0, 1, 1, 0]
  );
  const stop3Y = useTransform(
    smoothProgress,
    [0.32, 0.36, 0.44, 0.48],
    [22, 0, 0, -18]
  );

  // Stop 4: Upper Mirror & Knitwear POV copy (Right column on desktop)
  const stop4Opacity = useTransform(
    smoothProgress,
    [0.48, 0.52, 0.6, 0.64],
    [0, 1, 1, 0]
  );
  const stop4Y = useTransform(
    smoothProgress,
    [0.48, 0.52, 0.6, 0.64],
    [22, 0, 0, -18]
  );

  // Stop 5: Back Illuminated Bag Niche & Shoe Cubby POV copy (Left column on desktop)
  const stop5Opacity = useTransform(
    smoothProgress,
    [0.64, 0.68, 0.76, 0.8],
    [0, 1, 1, 0]
  );
  const stop5Y = useTransform(
    smoothProgress,
    [0.64, 0.68, 0.76, 0.8],
    [22, 0, 0, -18]
  );

  // Stop 6: Final Arrival Reveal (fades out cleanly before unpinning behind header)
  const stop6Opacity = useTransform(
    smoothProgress,
    [0.82, 0.87, 0.95, 0.99],
    [0, 1, 1, 0]
  );
  const stop6Y = useTransform(smoothProgress, [0.82, 0.87], [16, 0]);

  // ---------------------------------------------------------------------------
  // 3. ONE CLOTHING ITEM ADDED AT EACH SCROLL STOP
  // ---------------------------------------------------------------------------
  // Stop 2 (16% -> 24%): White Ribbed Tank glides from left rail, starts hero-centered,
  // then rises to upper torso as Jeans arrive in Stop 3
  const tankOpacity = useTransform(smoothProgress, [0.16, 0.22], [0, 1]);
  const tankX = useTransform(smoothProgress, [0.16, 0.23], [-140, 0]);
  const tankY = useTransform(smoothProgress, [0.22, 0.32, 0.39], [110, 110, 0]);
  const tankScale = useTransform(
    smoothProgress,
    [0.22, 0.32, 0.39],
    [1.45, 1.45, 1]
  );

  // Stop 3 (32% -> 40%): High-Waisted Wide-Leg Jeans glide up + Espresso Belt locks onto waist
  const jeansOpacity = useTransform(smoothProgress, [0.32, 0.38], [0, 1]);
  const jeansY = useTransform(smoothProgress, [0.32, 0.39], [170, 0]);

  const beltOpacity = useTransform(smoothProgress, [0.36, 0.41], [0, 1]);
  const beltScale = useTransform(smoothProgress, [0.36, 0.41], [0.65, 1]);

  // Stop 4 (48% -> 56%): Chunky Chocolate Ribbed Cardigan sweeps over tank + Butterfly Necklace
  const cardiganOpacity = useTransform(smoothProgress, [0.48, 0.54], [0, 1]);
  const cardiganX = useTransform(smoothProgress, [0.48, 0.55], [135, 0]);
  const cardiganY = useTransform(smoothProgress, [0.48, 0.55], [-45, 0]);

  const necklaceOpacity = useTransform(smoothProgress, [0.51, 0.57], [0, 1]);
  const necklaceY = useTransform(smoothProgress, [0.51, 0.57], [-45, 0]);

  // Stop 5 (64% -> 72%): Chocolate Leather Shoulder Bag glides off niche + Cream/Taupe Sneakers
  const bagOpacity = useTransform(smoothProgress, [0.64, 0.7], [0, 1]);
  const bagX = useTransform(smoothProgress, [0.64, 0.71], [-115, 0]);
  const bagY = useTransform(smoothProgress, [0.64, 0.71], [-35, 0]);

  const sneakersOpacity = useTransform(smoothProgress, [0.66, 0.72], [0, 1]);
  const sneakersY = useTransform(smoothProgress, [0.66, 0.73], [95, 0]);

  // Stop 6 (79% -> 86%): Seamless cross-resolve into exact uploaded final outfit cutout
  const assembledOpacity = useTransform(smoothProgress, [0.79, 0.85], [1, 0]);
  const finalOutfitOpacity = useTransform(smoothProgress, [0.79, 0.85], [0, 1]);
  const outfitStageScale = useTransform(
    smoothProgress,
    [0.2, 0.8, 0.92],
    [0.98, 1.0, 1.04]
  );

  const primaryHref = isAuthenticated ? "/dashboard" : "/signup";

  function handleScrollBackUp() {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div className="relative w-full bg-[#070606] text-white">
      {/* =====================================================================
          STICKY MULTI-POV WALK-IN WARDROBE CINEMA (660vh scroll track)
          ===================================================================== */}
      <section
        ref={trackRef}
        aria-label="Walk-in wardrobe experience"
        className={reduced ? "relative min-h-screen w-full" : "relative h-[660vh] w-full"}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#070606]">
          {/* POV 1: Walnut Doorway Establishing Shot */}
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

          {/* POVs 2–6: Smoothly panning & zooming across distinct angles of the walk-in wardrobe */}
          <motion.div
            style={
              reduced
                ? { opacity: 1, scale: 1.12 }
                : {
                    scale: insideScale,
                    x: insideX,
                    y: insideY,
                    rotate: insideRotate,
                    opacity: insideOpacity,
                    transformOrigin: "50% 48%",
                  }
            }
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-inside.jpg"
              alt="Inside the illuminated luxury walk-in wardrobe"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* Subtle center contrast vignette during Stops 2–5 (keeps closet POV crisp around edges) */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 0 } : { opacity: midStageHaloOpacity }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(12,9,7,0.52)_0%,rgba(12,9,7,0.22)_46%,rgba(7,6,6,0.58)_100%)]"
          />

          {/* Finale optical rack-focus bokeh + warm 2700K golden sanctuary spotlight (Stop 6) */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 1 } : { opacity: finaleBokehOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#0b0806]/50 backdrop-blur-[7px]"
          />
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 1 } : { opacity: finaleBokehOpacity }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(235,214,178,0.3)_0%,rgba(196,158,106,0.12)_26%,rgba(7,6,6,0.72)_68%)]"
          />

          {/* Constant top & bottom gradient scrims for crisp legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/75 via-black/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-52 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
          />

          {/* Left atmospheric scrim fading out with opening hero copy */}
          <motion.div
            aria-hidden="true"
            style={reduced ? { opacity: 0.7 } : { opacity: stop1Opacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/75 via-black/35 to-transparent sm:w-3/4 lg:w-3/5"
          />

          {/* =================================================================
              STOP 1 COPY: DOORWAY ESTABLISHING HERO (0% -> 14%)
              ================================================================= */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { opacity: stop1Opacity, y: stop1Y }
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

              <p className="max-w-sm text-sm leading-relaxed text-white/72">
                Walk through your digital wardrobe — picking each piece you own
                until the complete outfit comes together.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center rounded-full bg-[#EBE1CC] px-6 py-3 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_12px_32px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0]"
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

          {/* Bottom-center "SCROLL TO BEGIN" cue */}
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

          {/* =================================================================
              STOPS 2–5 EDITORIAL POV COPY BLOCKS (Alternating Right / Left on lg+)
              Strictly placed in outer margins so they NEVER collide with center outfit
              ================================================================= */}
          {!reduced ? (
            <>
              {/* STOP 2 COPY (Right side): Left Hanging Rail POV + White Ribbed Tank */}
              <motion.div
                style={{ opacity: stop2Opacity, y: stop2Y }}
                className="pointer-events-none absolute inset-x-0 bottom-8 z-30 mx-auto flex max-w-7xl justify-center px-6 sm:px-10 lg:top-0 lg:bottom-0 lg:items-center lg:justify-end lg:px-14"
              >
                <div className="max-w-xs rounded-2xl border border-white/12 bg-black/45 p-5 backdrop-blur-md lg:max-w-[330px] lg:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#EBE1CC]">
                    01 / 05 · Left Rail POV
                  </p>
                  <h3 className="mt-2 font-sans text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-white lg:text-[1.85rem]">
                    Start with one
                    <br />
                    effortless base.
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Pull a crisp white ribbed tank from your digitized tops rack
                    — tailored to your Style DNA fit and comfort.
                  </p>
                </div>
              </motion.div>

              {/* STOP 3 COPY (Left side): Right Denim & Drawers POV + Wide-Leg Jeans & Belt */}
              <motion.div
                style={{ opacity: stop3Opacity, y: stop3Y }}
                className="pointer-events-none absolute inset-x-0 bottom-8 z-30 mx-auto flex max-w-7xl justify-center px-6 sm:px-10 lg:top-0 lg:bottom-0 lg:items-center lg:justify-start lg:px-14"
              >
                <div className="max-w-xs rounded-2xl border border-white/12 bg-black/45 p-5 backdrop-blur-md lg:max-w-[330px] lg:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#EBE1CC]">
                    02 / 05 · Denim &amp; Drawers POV
                  </p>
                  <h3 className="mt-2 font-sans text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-white lg:text-[1.85rem]">
                    Anchored from
                    <br />
                    the waist down.
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Pair high-waisted wide-leg blue denim with an espresso
                    brass-buckle belt — filtered strictly by what&apos;s clean.
                  </p>
                </div>
              </motion.div>

              {/* STOP 4 COPY (Right side): Upper Knitwear & Mirror POV + Cardigan & Necklace */}
              <motion.div
                style={{ opacity: stop4Opacity, y: stop4Y }}
                className="pointer-events-none absolute inset-x-0 bottom-8 z-30 mx-auto flex max-w-7xl justify-center px-6 sm:px-10 lg:top-0 lg:bottom-0 lg:items-center lg:justify-end lg:px-14"
              >
                <div className="max-w-xs rounded-2xl border border-white/12 bg-black/45 p-5 backdrop-blur-md lg:max-w-[330px] lg:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#EBE1CC]">
                    03 / 05 · Knitwear &amp; Mirror POV
                  </p>
                  <h3 className="mt-2 font-sans text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-white lg:text-[1.85rem]">
                    Layered for
                    <br />
                    today&apos;s forecast.
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Drape a chunky chocolate ribbed cardigan and dainty silver
                    butterfly pendant — explained clearly with one-tap swaps.
                  </p>
                </div>
              </motion.div>

              {/* STOP 5 COPY (Left side): Illuminated Bag Niche & Shoe Cubby POV + Bag & Sneakers */}
              <motion.div
                style={{ opacity: stop5Opacity, y: stop5Y }}
                className="pointer-events-none absolute inset-x-0 bottom-8 z-30 mx-auto flex max-w-7xl justify-center px-6 sm:px-10 lg:top-0 lg:bottom-0 lg:items-center lg:justify-start lg:px-14"
              >
                <div className="max-w-xs rounded-2xl border border-white/12 bg-black/45 p-5 backdrop-blur-md lg:max-w-[330px] lg:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#EBE1CC]">
                    04 / 05 · Accessory Niche POV
                  </p>
                  <h3 className="mt-2 font-sans text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-white lg:text-[1.85rem]">
                    Finished with
                    <br />
                    intentional detail.
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    Add your slouchy leather shoulder bag and cream-taupe
                    sneakers — or test wishlist buys in Smart Buy first.
                  </p>
                </div>
              </motion.div>
            </>
          ) : null}

          {/* =================================================================
              CENTER GARMENT-BY-GARMENT ASSEMBLY STAGE
              ================================================================= */}
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-36 pt-16 sm:pb-32 lg:pb-24">
            <motion.div
              style={reduced ? { scale: 1 } : { scale: outfitStageScale }}
              className="relative h-[50vh] max-h-[540px] min-h-[320px] w-[230px] sm:h-[58vh] sm:w-[290px] lg:h-[63vh] lg:w-[340px]"
            >
              {/* Soft floor shadow grounding the outfit */}
              <motion.div
                aria-hidden="true"
                style={reduced ? { opacity: 1 } : { opacity: tankOpacity }}
                className="absolute bottom-2 left-1/2 h-7 w-[58%] -translate-x-1/2 rounded-full bg-black/55 blur-xl"
              />

              {/* Individual assembling garments (Stops 2 -> 5) */}
              <motion.div
                style={reduced ? { opacity: 0 } : { opacity: assembledOpacity }}
                className="absolute inset-0"
              >
                {/* STOP 5: Cream & Taupe Suede Sneakers (tucked behind denim hems) */}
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

                {/* STOP 3: High-Waisted Wide-Leg Medium-Wash Blue Jeans */}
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

                {/* STOP 2: White Ribbed Square-Neck Tank Top */}
                <motion.div
                  style={
                    reduced
                      ? { opacity: 1 }
                      : {
                          x: tankX,
                          y: tankY,
                          scale: tankScale,
                          opacity: tankOpacity,
                        }
                  }
                  className="absolute left-1/2 top-[7%] z-20 h-[20.5%] w-[32%] -translate-x-1/2"
                >
                  <Image
                    src="/images/landing/tank.png"
                    alt="White fine-ribbed square-neck cropped tank top"
                    fill
                    sizes="180px"
                    className="object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
                  />
                </motion.div>

                {/* STOP 3: Dark Espresso Leather Belt with Antique Brass Buckle */}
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

                {/* STOP 4: Chunky Dark Chocolate Ribbed Cropped Cardigan */}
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
                    className="object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.58)]"
                  />
                </motion.div>

                {/* STOP 4: Dainty Silver Butterfly Pendant Necklace */}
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

                {/* STOP 5: Dark Chocolate Smooth Leather Shoulder Bag */}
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

              {/* STOP 6: EXACT COMPLETE FINAL OUTFIT RESOLUTION */}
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
              STOP 6 COPY: MIRROR SANCTUARY FINAL ARRIVAL (82% -> 99%)
              ================================================================= */}
          <motion.div
            style={
              reduced
                ? { opacity: 1 }
                : { opacity: stop6Opacity, y: stop6Y }
            }
            className="pointer-events-none absolute inset-x-0 bottom-7 z-30 flex flex-col items-center gap-1.5 px-6 text-center sm:bottom-9"
          >
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#EBE1CC]/90">
              05 / 05 · Your Look Is Ready
            </span>
            <p className="font-sans text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Styled For Today
            </p>
            <p className="text-xs text-white/70">
              Every piece owned, verified, and ready to wear.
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
