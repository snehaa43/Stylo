"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { BlurReveal, LineByLineBlur } from "./blur-reveal";
import { ChapterRail, type ChapterMeta } from "./chapter-rail";
import { PinnedWardrobeStage } from "./pinned-wardrobe-stage";
import { RollButton } from "./roll-button";
import { WavyCurtain } from "./wavy-curtain";

const CHAPTERS: readonly ChapterMeta[] = [
  { id: "chapter-dna", num: "01", label: "Style DNA", dark: false },
  { id: "chapter-wardrobe", num: "02", label: "Wardrobe", dark: true },
  { id: "chapter-stylist", num: "03", label: "AI Stylist", dark: false },
  { id: "chapter-smart-buy", num: "04", label: "Smart Buy", dark: true },
  { id: "chapter-stylo", num: "05", label: "Stylo", dark: true },
] as const;

export function StyloScrollStory({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [climaxSwapped, setClimaxSwapped] = useState(false);

  // Live scroll-scrubbed telemetry numbers (Salterne signature detail)
  const [dnaSignals, setDnaSignals] = useState(4);
  const [catalogCategories, setCatalogCategories] = useState(6);
  const [ownedScore, setOwnedScore] = useState(92);
  const [unlockedCombos, setUnlockedCombos] = useState(2);
  const [claritySec, setClaritySec] = useState(28);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(4, Math.max(0, Math.floor(latest * 5)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }

    const shouldSwap = latest >= 0.89;
    if (shouldSwap !== climaxSwapped) {
      setClimaxSwapped(shouldSwap);
    }

    // Scrub each chapter's telemetry counter within its scroll slice
    const ch1 = Math.min(1, Math.max(0, latest / 0.2));
    setDnaSignals(Math.round(4 + ch1 * 14));

    const ch2 = Math.min(1, Math.max(0, (latest - 0.18) / 0.22));
    setCatalogCategories(Math.round(4 + ch2 * 8));

    const ch3 = Math.min(1, Math.max(0, (latest - 0.38) / 0.22));
    setOwnedScore(Math.round(88 + ch3 * 12));

    const ch4 = Math.min(1, Math.max(0, (latest - 0.58) / 0.22));
    setUnlockedCombos(Math.round(1 + ch4 * 5));

    const ch5 = Math.min(1, Math.max(0, (latest - 0.78) / 0.2));
    setClaritySec(Math.round(30 - ch5 * 18));
  });

  const isDarkTheme = CHAPTERS[activeIndex]?.dark ?? false;

  // Sync adaptive header contrast with the active chapter band
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("stylo:landing-theme", { detail: { dark: isDarkTheme } })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("stylo:landing-theme", { detail: { dark: false } })
      );
    };
  }, [isDarkTheme]);

  const primaryHref = isAuthenticated ? "/dashboard" : "/signup";

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Right-edge fixed chapter progress rail */}
      <ChapterRail
        chapters={CHAPTERS}
        activeIndex={activeIndex}
        progress={smoothProgress}
        isDarkTheme={isDarkTheme}
      />

      {/* Sticky pinned floating centerpiece across all 5 chapters */}
      <PinnedWardrobeStage
        progress={smoothProgress}
        activeIndex={activeIndex}
        isDarkTheme={isDarkTheme}
      />

      {/* Vertically scrolling editorial chapters sliding behind the pinned stage */}
      <div className="relative -mt-[100vh]">
        {/* ================================================================
            CHAPTER 01 — STYLE DNA (Off-White #f6f4ec)
            ================================================================ */}
        <section
          id="chapter-dna"
          className="relative flex min-h-screen flex-col justify-between bg-[#f6f4ec] px-5 pb-16 pt-24 text-[#1e2a21] sm:px-10 lg:px-16"
        >
          {/* Top-left editorial headline (z-10 subtly tucks behind z-20 centerpiece) */}
          <div className="relative z-10 max-w-2xl space-y-4">
            <BlurReveal delay={0.04}>
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#506053]">
                <span className="font-semibold text-[var(--tomato)]">01</span>
                <span className="inline-block h-px w-8 bg-[#1e2a21]/30" />
                <span>STYLE DNA · PERSONAL IDENTITY</span>
              </p>
            </BlurReveal>

            <h1 className="font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#1e2a21] sm:text-7xl lg:text-[5.5rem]">
              <BlurReveal delay={0.1}>
                <span className="block">DRESS ON</span>
              </BlurReveal>
              <BlurReveal delay={0.22}>
                <span className="block pl-8 italic text-[#26382b] sm:pl-16 lg:pl-24">
                  PURPOSE
                </span>
              </BlurReveal>
            </h1>

            <BlurReveal delay={0.3}>
              <h2 className="font-sans text-sm font-medium tracking-wide text-[#506053] sm:text-base">
                Your wardrobe. Your lifestyle. Your personal stylist.
              </h2>
            </BlurReveal>
          </div>

          {/* Mobile breathing space for pinned centerpiece */}
          <div className="h-56 sm:h-64 lg:h-24" aria-hidden="true" />

          {/* Bottom-right telemetry, 3-line blur body, and Tomato Red CTA */}
          <div className="relative z-30 ml-auto flex max-w-sm flex-col items-start space-y-4 sm:mr-10 lg:mr-20">
            <BlurReveal delay={0.18}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#506053] tabular-nums">
                — STYLE SIGNALS{" "}
                <span className="font-semibold text-[var(--tomato)]">
                  {dnaSignals} CAPTURED
                </span>
              </p>
            </BlurReveal>

            <LineByLineBlur
              baseDelay={0.26}
              className="space-y-1 text-sm leading-[1.55] text-[#354638]"
              lines={[
                "Stylo learns your preferred colors, fits, and comfort needs",
                "across western, ethnic, and Indo-western silhouettes —",
                "an editable Style DNA that evolves as you do.",
              ]}
            />

            <BlurReveal delay={0.48} className="flex flex-wrap items-center gap-3 pt-1">
              <RollButton
                href={primaryHref}
                label={isAuthenticated ? "Open Dashboard" : "Create your account"}
                variant="tomato"
              />
              <RollButton
                href="/features"
                label="Explore features"
                variant="outline-dark"
                showArrow={false}
              />
            </BlurReveal>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 02 — DIGITAL WARDROBE (Sage Green #6b836c)
            ================================================================ */}
        <section
          id="chapter-wardrobe"
          className="relative flex min-h-screen flex-col justify-between bg-[#6b836c] px-5 pb-16 pt-28 text-[#f6f4ec] sm:px-10 lg:px-16"
        >
          <WavyCurtain fillColor="#6b836c" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <BlurReveal delay={0.04}>
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#f6f4ec]/80">
                <span className="font-semibold text-[#ffd2c9]">02</span>
                <span className="inline-block h-px w-8 bg-[#f6f4ec]/40" />
                <span>DIGITAL WARDROBE · EVERY PIECE</span>
              </p>
            </BlurReveal>

            <h2 className="font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#f6f4ec] sm:text-7xl lg:text-[5.5rem]">
              <BlurReveal delay={0.1}>
                <span className="block">OWNED,</span>
              </BlurReveal>
              <BlurReveal delay={0.22}>
                <span className="block pl-8 italic text-[#f6f4ec]/95 sm:pl-16 lg:pl-24">
                  ORGANIZED
                </span>
              </BlurReveal>
            </h2>
          </div>

          <div className="h-56 sm:h-64 lg:h-24" aria-hidden="true" />

          <div className="relative z-30 ml-auto flex max-w-sm flex-col items-start space-y-4 sm:mr-10 lg:mr-20">
            <BlurReveal delay={0.16}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f6f4ec]/85 tabular-nums">
                — CATEGORIES{" "}
                <span className="font-semibold text-[#ffffff]">
                  {catalogCategories} FIRST-CLASS
                </span>
              </p>
            </BlurReveal>

            <LineByLineBlur
              baseDelay={0.24}
              className="space-y-1 text-sm leading-[1.55] text-[#f6f4ec]/90"
              lines={[
                "Snap photos of shirts, kurtis, sarees, jeans, and sneakers.",
                "Gemini extracts editable attributes while private storage",
                "tracks what is available, in laundry, or archived.",
              ]}
            />

            <BlurReveal delay={0.44} className="flex flex-wrap items-center gap-3 pt-1">
              <RollButton
                href={isAuthenticated ? "/wardrobe/add" : "/signup"}
                label="Digitize your closet"
                variant="tomato"
              />
              <RollButton
                href="/about"
                label="Our vision"
                variant="outline-light"
                showArrow={false}
              />
            </BlurReveal>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 03 — AI STYLIST & REAL CONTEXT (Warm Off-White #efede3)
            ================================================================ */}
        <section
          id="chapter-stylist"
          className="relative flex min-h-screen flex-col justify-between bg-[#efede3] px-5 pb-16 pt-28 text-[#1e2a21] sm:px-10 lg:px-16"
        >
          <WavyCurtain fillColor="#efede3" flip />

          <div className="relative z-10 max-w-2xl space-y-4">
            <BlurReveal delay={0.04}>
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#506053]">
                <span className="font-semibold text-[var(--tomato)]">03</span>
                <span className="inline-block h-px w-8 bg-[#1e2a21]/30" />
                <span>AI STYLIST · REAL-LIFE CONTEXT</span>
              </p>
            </BlurReveal>

            <h2 className="font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#1e2a21] sm:text-7xl lg:text-[5.5rem]">
              <BlurReveal delay={0.1}>
                <span className="block">STYLED</span>
              </BlurReveal>
              <BlurReveal delay={0.22}>
                <span className="block pl-8 italic text-[#26382b] sm:pl-16 lg:pl-24">
                  FOR TODAY
                </span>
              </BlurReveal>
            </h2>
          </div>

          <div className="h-56 sm:h-64 lg:h-24" aria-hidden="true" />

          <div className="relative z-30 ml-auto flex max-w-sm flex-col items-start space-y-4 sm:mr-10 lg:mr-20">
            <BlurReveal delay={0.16}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#506053] tabular-nums">
                — OWNED MATCH{" "}
                <span className="font-semibold text-[var(--tomato)]">
                  {ownedScore}% VERIFIED
                </span>
              </p>
            </BlurReveal>

            <LineByLineBlur
              baseDelay={0.24}
              className="space-y-1 text-sm leading-[1.55] text-[#354638]"
              lines={[
                "Request looks for college, internships, festivals, or rain.",
                "Every outfit uses verified available pieces you own —",
                "with clear explanations, swaps, and Outfit Rescue.",
              ]}
            />

            <BlurReveal delay={0.44} className="flex flex-wrap items-center gap-3 pt-1">
              <RollButton
                href={isAuthenticated ? "/stylist" : "/signup"}
                label="Try AI Stylist"
                variant="tomato"
              />
            </BlurReveal>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 04 — SMART BUY & INSIGHTS (Deep Botanical Sage #26382b)
            ================================================================ */}
        <section
          id="chapter-smart-buy"
          className="relative flex min-h-screen flex-col justify-between bg-[#26382b] px-5 pb-16 pt-28 text-[#f6f4ec] sm:px-10 lg:px-16"
        >
          <WavyCurtain fillColor="#26382b" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <BlurReveal delay={0.04}>
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#dce6d9]/80">
                <span className="font-semibold text-[var(--tomato)]">04</span>
                <span className="inline-block h-px w-8 bg-[#dce6d9]/35" />
                <span>SMART BUY &amp; CALENDAR · CLARITY</span>
              </p>
            </BlurReveal>

            <h2 className="font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#f6f4ec] sm:text-7xl lg:text-[5.5rem]">
              <BlurReveal delay={0.1}>
                <span className="block">BOUGHT</span>
              </BlurReveal>
              <BlurReveal delay={0.22}>
                <span className="block pl-8 italic text-[#dce6d9] sm:pl-16 lg:pl-24">
                  INTENTIONALLY
                </span>
              </BlurReveal>
            </h2>
          </div>

          <div className="h-56 sm:h-64 lg:h-24" aria-hidden="true" />

          <div className="relative z-30 ml-auto flex max-w-sm flex-col items-start space-y-4 sm:mr-10 lg:mr-20">
            <BlurReveal delay={0.16}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#dce6d9]/80 tabular-nums">
                — NEW LOOKS{" "}
                <span className="font-semibold text-[var(--tomato)]">
                  +{unlockedCombos} UNLOCKED
                </span>
              </p>
            </BlurReveal>

            <LineByLineBlur
              baseDelay={0.24}
              className="space-y-1 text-sm leading-[1.55] text-[#dce6d9]/90"
              lines={[
                "Check potential purchases for duplicates and budget fit",
                "before spending. Plan outfits on your calendar and track",
                "real wear history, gaps, and measured cost per wear.",
              ]}
            />

            <BlurReveal delay={0.44} className="flex flex-wrap items-center gap-3 pt-1">
              <RollButton
                href={isAuthenticated ? "/smart-buy" : "/signup"}
                label="Explore Smart Buy"
                variant="tomato"
              />
            </BlurReveal>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 05 — CLIMAX WITH IN-PLACE BLUR CROSS-MORPH (#1c2a20)
            ================================================================ */}
        <section
          id="chapter-stylo"
          className="relative flex min-h-screen flex-col justify-between bg-[#1c2a20] px-5 pb-20 pt-28 text-[#f6f4ec] sm:px-10 lg:px-16"
        >
          <WavyCurtain fillColor="#1c2a20" flip />

          <div className="relative z-10 max-w-2xl space-y-4">
            <BlurReveal delay={0.04}>
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#dce6d9]/80">
                <span className="font-semibold text-[var(--tomato)]">05</span>
                <span className="inline-block h-px w-8 bg-[#dce6d9]/35" />
                <span>STYLO · READY WHEN YOU ARE</span>
              </p>
            </BlurReveal>

            {/* Salterne signature in-place blur cross-morph headline swap */}
            <div className="relative min-h-[110px] sm:min-h-[155px] lg:min-h-[185px]">
              <AnimatePresence mode="sync">
                {!climaxSwapped || reduced ? (
                  <motion.h2
                    key="climax-a"
                    initial={reduced ? undefined : { opacity: 0, filter: "blur(12px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={reduced ? undefined : { opacity: 0, filter: "blur(12px)" }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 top-0 font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#f6f4ec] sm:text-7xl lg:text-[5.5rem]"
                  >
                    <span className="block">YOUR CLOSET,</span>
                    <span className="block pl-8 italic text-[#dce6d9] sm:pl-16 lg:pl-24">
                      UNLOCKED
                    </span>
                  </motion.h2>
                ) : (
                  <motion.h2
                    key="climax-b"
                    initial={{ opacity: 0, filter: "blur(12px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(12px)" }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 top-0 font-editorial text-5xl font-medium uppercase leading-[0.92] tracking-[-0.02em] text-[#f6f4ec] sm:text-7xl lg:text-[5.5rem]"
                  >
                    <span className="block">YOUR STYLE,</span>
                    <span className="block pl-8 italic text-[var(--tomato)] sm:pl-16 lg:pl-24">
                      DAILY
                    </span>
                  </motion.h2>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="h-56 sm:h-64 lg:h-24" aria-hidden="true" />

          <div className="relative z-30 ml-auto flex max-w-sm flex-col items-start space-y-4 sm:mr-10 lg:mr-20">
            <BlurReveal delay={0.14}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#dce6d9]/80 tabular-nums">
                — MORNING DECISIONS{" "}
                <span className="font-semibold text-[var(--tomato)]">
                  {claritySec} SEC
                </span>
              </p>
            </BlurReveal>

            <LineByLineBlur
              baseDelay={0.22}
              className="space-y-1 text-sm leading-[1.55] text-[#dce6d9]/90"
              lines={[
                "Style DNA, Digital Wardrobe, AI Stylist, Outfit Rescue,",
                "Smart Buy, Calendar, and Chat — built around the clothes",
                "you already own and the comfort you actually live in.",
              ]}
            />

            <BlurReveal delay={0.42} className="flex flex-wrap items-center gap-3 pt-2">
              <RollButton
                href={primaryHref}
                label={isAuthenticated ? "Enter Workspace" : "Start free with Stylo"}
                variant="tomato"
                size="lg"
              />
              {!isAuthenticated ? (
                <RollButton
                  href="/login"
                  label="Sign in"
                  variant="outline-light"
                  size="lg"
                  showArrow={false}
                />
              ) : null}
            </BlurReveal>
          </div>
        </section>
      </div>
    </div>
  );
}
