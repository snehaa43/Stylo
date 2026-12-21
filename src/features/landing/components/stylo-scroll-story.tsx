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
import {
  MobileOutfitPreview,
  PinnedWardrobeStage,
} from "./pinned-wardrobe-stage";
import { RollButton } from "./roll-button";
import { WavyCurtain } from "./wavy-curtain";

const CHAPTERS: readonly ChapterMeta[] = [
  { id: "chapter-dna", num: "01", label: "Style DNA", dark: false },
  { id: "chapter-wardrobe", num: "02", label: "Wardrobe", dark: false },
  { id: "chapter-stylist", num: "03", label: "AI Stylist", dark: true },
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

  // Live scroll-scrubbed editorial telemetry counters
  const [dnaSignals, setDnaSignals] = useState(4);
  const [catalogCategories, setCatalogCategories] = useState(6);
  const [ownedScore, setOwnedScore] = useState(92);
  const [unlockedCombos, setUnlockedCombos] = useState(2);
  const [claritySec, setClaritySec] = useState(28);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(4, Math.max(0, Math.floor(latest * 5)));
    if (idx !== activeIndex) setActiveIndex(idx);

    const shouldSwap = latest >= 0.88;
    if (shouldSwap !== climaxSwapped) setClimaxSwapped(shouldSwap);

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

  // Dedicated 3-column desktop grid: Left text | Unobstructed Center Outfit | Right text
  const chapterGridClass =
    "mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px_minmax(0,1fr)] lg:gap-8 lg:px-12 xl:grid-cols-[minmax(0,1fr)_400px_minmax(0,1fr)]";

  return (
    <div ref={containerRef} className="relative w-full">
      <ChapterRail
        chapters={CHAPTERS}
        activeIndex={activeIndex}
        progress={smoothProgress}
        isDarkTheme={isDarkTheme}
      />

      {/* Desktop pinned center outfit stage */}
      <PinnedWardrobeStage
        progress={smoothProgress}
        activeIndex={activeIndex}
        isDarkTheme={isDarkTheme}
      />

      {/* Vertically scrolling editorial chapters cleanly aligned around the center lane */}
      <div className="relative lg:-mt-[100vh]">
        {/* ================================================================
            CHAPTER 01 — STYLE DNA (Warm Alabaster Cream #faf7f2)
            ================================================================ */}
        <section
          id="chapter-dna"
          className="relative flex min-h-screen items-center bg-[#faf7f2] pb-16 pt-24 text-[#1f1714]"
        >
          <div className={chapterGridClass}>
            {/* Left column: Eyebrow + Serif Headline */}
            <div className="relative z-10 space-y-4">
              <BlurReveal delay={0.04}>
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#665850]">
                  <span className="font-semibold text-[var(--cta)]">01</span>
                  <span className="inline-block h-px w-7 bg-[#1f1714]/25" />
                  <span>STYLE DNA</span>
                </p>
              </BlurReveal>

              <h1 className="font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#1f1714] sm:text-5xl xl:text-[3.65rem]">
                <BlurReveal delay={0.1}>
                  <span className="block whitespace-nowrap">DRESS ON</span>
                </BlurReveal>
                <BlurReveal delay={0.2}>
                  <span className="block whitespace-nowrap pl-6 italic text-[var(--cta)] sm:pl-9">
                    PURPOSE
                  </span>
                </BlurReveal>
              </h1>

              <BlurReveal delay={0.28}>
                <h2 className="max-w-sm font-sans text-sm font-medium leading-relaxed text-[#665850] sm:text-base">
                  Your wardrobe. Your lifestyle. Your personal stylist.
                </h2>
              </BlurReveal>
            </div>

            {/* Center lane: Empty on desktop (occupied by pinned outfit), inline visual on mobile */}
            <div className="flex items-center justify-center">
              <MobileOutfitPreview stage={0} />
            </div>

            {/* Right column: Live telemetry + 3-line blur copy + Burgundy CTA */}
            <div className="relative z-30 flex flex-col items-start space-y-4 lg:pl-4">
              <BlurReveal delay={0.16}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#665850] tabular-nums">
                  — STYLE SIGNALS{" "}
                  <span className="font-semibold text-[var(--cta)]">
                    {dnaSignals} CAPTURED
                  </span>
                </p>
              </BlurReveal>

              <LineByLineBlur
                baseDelay={0.24}
                className="max-w-[380px] space-y-1 text-sm leading-[1.65] text-[#453832]"
                lines={[
                  "Start with one staple — a clean white tee.",
                  "Stylo learns your colors, fits, and comfort",
                  "across western, ethnic, and Indo-western wear.",
                ]}
              />

              <BlurReveal delay={0.44} className="flex flex-wrap items-center gap-3 pt-2">
                <RollButton
                  href={primaryHref}
                  label={isAuthenticated ? "Open Dashboard" : "Create your account"}
                  variant="primary"
                />
                <RollButton
                  href="/features"
                  label="Features"
                  variant="outline-dark"
                  showArrow={false}
                />
              </BlurReveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 02 — DIGITAL WARDROBE (Champagne Sand #efe9de)
            ================================================================ */}
        <section
          id="chapter-wardrobe"
          className="relative flex min-h-screen items-center bg-[#efe9de] pb-16 pt-28 text-[#1f1714]"
        >
          <WavyCurtain fillColor="#efe9de" />

          <div className={chapterGridClass}>
            <div className="relative z-10 space-y-4">
              <BlurReveal delay={0.04}>
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#665850]">
                  <span className="font-semibold text-[var(--cta)]">02</span>
                  <span className="inline-block h-px w-7 bg-[#1f1714]/25" />
                  <span>DIGITAL WARDROBE</span>
                </p>
              </BlurReveal>

              <h2 className="font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#1f1714] sm:text-5xl xl:text-[3.65rem]">
                <BlurReveal delay={0.1}>
                  <span className="block whitespace-nowrap">OWNED,</span>
                </BlurReveal>
                <BlurReveal delay={0.2}>
                  <span className="block whitespace-nowrap pl-6 italic text-[#4d3429] sm:pl-9">
                    ORGANIZED
                  </span>
                </BlurReveal>
              </h2>
            </div>

            <div className="flex items-center justify-center">
              <MobileOutfitPreview stage={1} />
            </div>

            <div className="relative z-30 flex flex-col items-start space-y-4 lg:pl-4">
              <BlurReveal delay={0.16}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#665850] tabular-nums">
                  — CATALOG{" "}
                  <span className="font-semibold text-[var(--cta)]">
                    {catalogCategories} CATEGORIES
                  </span>
                </p>
              </BlurReveal>

              <LineByLineBlur
                baseDelay={0.24}
                className="max-w-[380px] space-y-1 text-sm leading-[1.65] text-[#453832]"
                lines={[
                  "Pair wide-leg denim, kurtis, and leather belts.",
                  "Upload photos for editable AI attributes while",
                  "tracking available, laundry, and archived items.",
                ]}
              />

              <BlurReveal delay={0.44} className="flex flex-wrap items-center gap-3 pt-2">
                <RollButton
                  href={isAuthenticated ? "/wardrobe/add" : "/signup"}
                  label="Digitize your closet"
                  variant="primary"
                />
                <RollButton
                  href="/about"
                  label="Our vision"
                  variant="outline-dark"
                  showArrow={false}
                />
              </BlurReveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 03 — AI STYLIST (Deep Slate Denim #202b38)
            ================================================================ */}
        <section
          id="chapter-stylist"
          className="relative flex min-h-screen items-center bg-[#202b38] pb-16 pt-28 text-[#faf7f2]"
        >
          <WavyCurtain fillColor="#202b38" flip />

          <div className={chapterGridClass}>
            <div className="relative z-10 space-y-4">
              <BlurReveal delay={0.04}>
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#c8d3df]/80">
                  <span className="font-semibold text-[#c8a26a]">03</span>
                  <span className="inline-block h-px w-7 bg-[#faf7f2]/30" />
                  <span>AI STYLIST</span>
                </p>
              </BlurReveal>

              <h2 className="font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#faf7f2] sm:text-5xl xl:text-[3.65rem]">
                <BlurReveal delay={0.1}>
                  <span className="block whitespace-nowrap">LAYERED</span>
                </BlurReveal>
                <BlurReveal delay={0.2}>
                  <span className="block whitespace-nowrap pl-6 italic text-[#c8a26a] sm:pl-9">
                    FOR TODAY
                  </span>
                </BlurReveal>
              </h2>
            </div>

            <div className="flex items-center justify-center">
              <MobileOutfitPreview stage={2} />
            </div>

            <div className="relative z-30 flex flex-col items-start space-y-4 lg:pl-4">
              <BlurReveal delay={0.16}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c8d3df]/85 tabular-nums">
                  — OWNED MATCH{" "}
                  <span className="font-semibold text-[#c8a26a]">
                    {ownedScore}% VERIFIED
                  </span>
                </p>
              </BlurReveal>

              <LineByLineBlur
                baseDelay={0.24}
                className="max-w-[380px] space-y-1 text-sm leading-[1.65] text-[#e2e8f0]/88"
                lines={[
                  "Drape a ribbed brown cardigan as evenings cool.",
                  "Every look draws strictly from owned pieces —",
                  "with clear explanations, swaps, and Rescue.",
                ]}
              />

              <BlurReveal delay={0.44} className="pt-2">
                <RollButton
                  href={isAuthenticated ? "/stylist" : "/signup"}
                  label="Try AI Stylist"
                  variant="primary"
                />
              </BlurReveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 04 — SMART BUY & INSIGHTS (Rich Espresso #231814)
            ================================================================ */}
        <section
          id="chapter-smart-buy"
          className="relative flex min-h-screen items-center bg-[#231814] pb-16 pt-28 text-[#faf7f2]"
        >
          <WavyCurtain fillColor="#231814" />

          <div className={chapterGridClass}>
            <div className="relative z-10 space-y-4">
              <BlurReveal delay={0.04}>
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#e4d6c8]/75">
                  <span className="font-semibold text-[#c8a26a]">04</span>
                  <span className="inline-block h-px w-7 bg-[#faf7f2]/30" />
                  <span>SMART BUY &amp; CALENDAR</span>
                </p>
              </BlurReveal>

              <h2 className="font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#faf7f2] sm:text-5xl xl:text-[3.65rem]">
                <BlurReveal delay={0.1}>
                  <span className="block whitespace-nowrap">BOUGHT</span>
                </BlurReveal>
                <BlurReveal delay={0.2}>
                  <span className="block whitespace-nowrap pl-6 italic text-[#f08a99] sm:pl-9">
                    WITH CLARITY
                  </span>
                </BlurReveal>
              </h2>
            </div>

            <div className="flex items-center justify-center">
              <MobileOutfitPreview stage={3} />
            </div>

            <div className="relative z-30 flex flex-col items-start space-y-4 lg:pl-4">
              <BlurReveal delay={0.16}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#e4d6c8]/80 tabular-nums">
                  — NEW LOOKS{" "}
                  <span className="font-semibold text-[#c8a26a]">
                    +{unlockedCombos} UNLOCKED
                  </span>
                </p>
              </BlurReveal>

              <LineByLineBlur
                baseDelay={0.24}
                className="max-w-[380px] space-y-1 text-sm leading-[1.65] text-[#ebe0d6]/85"
                lines={[
                  "Eyeing a brown leather bag or taupe sneakers?",
                  "Check overlap and budget fit before buying —",
                  "then plan looks and track real cost per wear.",
                ]}
              />

              <BlurReveal delay={0.44} className="pt-2">
                <RollButton
                  href={isAuthenticated ? "/smart-buy" : "/signup"}
                  label="Explore Smart Buy"
                  variant="primary"
                />
              </BlurReveal>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 05 — CLIMAX WITH IN-PLACE BLUR CROSS-MORPH (#1a1113)
            ================================================================ */}
        <section
          id="chapter-stylo"
          className="relative flex min-h-screen items-center bg-[#1a1113] pb-20 pt-28 text-[#faf7f2]"
        >
          <WavyCurtain fillColor="#1a1113" flip />

          <div className={chapterGridClass}>
            {/* Left column: In-place blur cross-morph headline */}
            <div className="relative z-10 space-y-4">
              <BlurReveal delay={0.04}>
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#e4d6c8]/75">
                  <span className="font-semibold text-[#c8a26a]">05</span>
                  <span className="inline-block h-px w-7 bg-[#faf7f2]/30" />
                  <span>STYLO · COMPLETE LOOK</span>
                </p>
              </BlurReveal>

              <div className="relative min-h-[100px] sm:min-h-[120px] xl:min-h-[135px]">
                <AnimatePresence mode="sync">
                  {!climaxSwapped || reduced ? (
                    <motion.h2
                      key="climax-a"
                      initial={
                        reduced
                          ? undefined
                          : { opacity: 0, filter: "blur(12px)" }
                      }
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={
                        reduced
                          ? undefined
                          : { opacity: 0, filter: "blur(12px)" }
                      }
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-0 top-0 font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#faf7f2] sm:text-5xl xl:text-[3.65rem]"
                    >
                      <span className="block whitespace-nowrap">YOUR CLOSET,</span>
                      <span className="block whitespace-nowrap pl-6 italic text-[#c8a26a] sm:pl-9">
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
                      className="absolute inset-x-0 top-0 font-editorial text-4xl font-medium uppercase leading-[0.96] tracking-[-0.02em] text-[#faf7f2] sm:text-5xl xl:text-[3.65rem]"
                    >
                      <span className="block whitespace-nowrap">YOUR STYLE,</span>
                      <span className="block whitespace-nowrap pl-6 italic text-[#f08a99] sm:pl-9">
                        DAILY
                      </span>
                    </motion.h2>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <MobileOutfitPreview stage={4} />
            </div>

            <div className="relative z-30 flex flex-col items-start space-y-4 lg:pl-4">
              <BlurReveal delay={0.14}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#e4d6c8]/80 tabular-nums">
                  — MORNING CLARITY{" "}
                  <span className="font-semibold text-[#c8a26a]">
                    {claritySec} SEC
                  </span>
                </p>
              </BlurReveal>

              <LineByLineBlur
                baseDelay={0.22}
                className="max-w-[380px] space-y-1 text-sm leading-[1.65] text-[#ebe0d6]/88"
                lines={[
                  "Style DNA, Digital Wardrobe, AI Stylist, Rescue,",
                  "Smart Buy, Calendar, and Chat — built around",
                  "the clothes you own and comfort you live in.",
                ]}
              />

              <BlurReveal delay={0.42} className="flex flex-wrap items-center gap-3 pt-2">
                <RollButton
                  href={isAuthenticated ? "/wardrobe" : "/signup"}
                  label={
                    isAuthenticated ? "Enter Wardrobe" : "Start free with Stylo"
                  }
                  variant="primary"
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
          </div>
        </section>
      </div>
    </div>
  );
}
