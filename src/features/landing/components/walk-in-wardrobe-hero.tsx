"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useClientAuthStatus } from "@/hooks/use-client-auth-status";

export type LandingSectionId = "top" | "features" | "about" | "privacy" | "cta";

const SECTION_SCROLL_RATIOS: Record<Exclude<LandingSectionId, "cta">, number> = {
  top: 0,
  features: 0.36,
  about: 0.62,
  privacy: 0.88,
};

interface WalkInWardrobeHeroProps {
  isAuthenticated?: boolean;
}

const FEATURE_HIGHLIGHTS = [
  {
    title: "Style DNA",
    detail: "Your colors, fits & aesthetic.",
  },
  {
    title: "Digital Wardrobe",
    detail: "Snap, organize & track every piece.",
  },
  {
    title: "AI Stylist",
    detail: "Outfits built from clothes you own.",
  },
  {
    title: "Smart Buy",
    detail: "Skip duplicates. Shop intentionally.",
  },
] as const;

const PRIVACY_PILLARS = [
  {
    icon: Lock,
    title: "Private Closet",
    detail: "Locked strictly to your account.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Photos",
    detail: "Signed private links. Never public.",
  },
  {
    icon: Trash2,
    title: "Full Control",
    detail: "Edit or delete everything anytime.",
  },
] as const;

/**
 * Clean Scrolltide "House"-inspired walk-in wardrobe hero:
 *  - Pure straight-ahead 1-point-perspective forward motion (ZERO rotation, ZERO floating clothes)
 *  - Transitions smoothly across 4 distinct interior angles walking deeper into the closet:
 *      01. Doorway Threshold  (`wardrobe-doorway.jpg`)   — Opening Hero + "SCROLL TO BEGIN"
 *      02. Center Aisle       (`wardrobe-inside.jpg`)    — Features
 *      03. Diagonal Interior  (`wardrobe-angle.jpg`)     — About Stylo
 *      04. Backlit Mirror End (`wardrobe-sanctuary.jpg`) — Privacy & Control
 *  - Unpins naturally into a deep obsidian (#070606) closing band with "Scroll Back Up" rewind.
 */
export function WalkInWardrobeHero({
  isAuthenticated: initialAuthenticated = false,
}: WalkInWardrobeHeroProps) {
  const isAuthenticated = useClientAuthStatus(initialAuthenticated);
  const trackRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [activeStop, setActiveStop] = useState<0 | 1 | 2 | 3>(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const next: 0 | 1 | 2 | 3 =
      latest < 0.2 ? 0 : latest < 0.49 ? 1 : latest < 0.75 ? 2 : 3;
    setActiveStop((prev) => (prev === next ? prev : next));
  });

  // ---------------------------------------------------------------------------
  // 1. PURE FORWARD 1-POINT-PERSPECTIVE CAMERA MOVEMENT (4 DISTINCT ANGLES)
  //    Strictly forward scale push-in along each shot's vanishing point —
  //    zero rotation, zero back-and-forth panning.
  // ---------------------------------------------------------------------------
  // Angle 1: Outside the open walnut doors -> stepping forward across the threshold
  const angle1Scale = useTransform(smoothProgress, [0, 0.28], [1.0, 1.3]);
  const angle1Opacity = useTransform(smoothProgress, [0, 0.18, 0.28], [1, 1, 0]);

  // Angle 2: Inside the center corridor -> gliding forward between illuminated hanging racks
  const angle2Opacity = useTransform(
    smoothProgress,
    [0.16, 0.26, 0.46, 0.56],
    [0, 1, 1, 0]
  );
  const angle2Scale = useTransform(smoothProgress, [0.16, 0.56], [1.0, 1.28]);

  // Angle 3: Diagonal interior perspective -> moving past hanging rails & bouclé bench
  const angle3Opacity = useTransform(
    smoothProgress,
    [0.44, 0.54, 0.72, 0.82],
    [0, 1, 1, 0]
  );
  const angle3Scale = useTransform(smoothProgress, [0.44, 0.82], [1.0, 1.22]);

  // Angle 4: Deep arrival right at the backlit full-length mirror & display niche
  const angle4Opacity = useTransform(smoothProgress, [0.7, 0.8, 1], [0, 1, 1]);
  const angle4Scale = useTransform(smoothProgress, [0.7, 1.0], [1.0, 1.16]);

  // ---------------------------------------------------------------------------
  // 2. CLEAN EDITORIAL CONTENT OVERLAYS (Opening -> Features -> About -> Privacy)
  // ---------------------------------------------------------------------------
  // Stop 1: Opening Hero (0% -> 18%)
  const heroOpacity = useTransform(smoothProgress, [0, 0.12, 0.19], [1, 1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.19], [0, -24]);
  const scrollPromptOpacity = useTransform(smoothProgress, [0, 0.08], [1, 0]);

  // Stop 2: Features (24% -> 48%)
  const featuresOpacity = useTransform(
    smoothProgress,
    [0.22, 0.28, 0.43, 0.49],
    [0, 1, 1, 0]
  );
  const featuresY = useTransform(
    smoothProgress,
    [0.22, 0.28, 0.43, 0.49],
    [22, 0, 0, -18]
  );

  // Stop 3: About (50% -> 74%)
  const aboutOpacity = useTransform(
    smoothProgress,
    [0.5, 0.56, 0.69, 0.75],
    [0, 1, 1, 0]
  );
  const aboutY = useTransform(
    smoothProgress,
    [0.5, 0.56, 0.69, 0.75],
    [22, 0, 0, -18]
  );

  // Stop 4: Privacy (76% -> 98%, fades cleanly before unpinning behind top nav)
  const privacyOpacity = useTransform(
    smoothProgress,
    [0.76, 0.82, 0.94, 0.99],
    [0, 1, 1, 0]
  );
  const privacyY = useTransform(
    smoothProgress,
    [0.76, 0.82, 0.94, 0.99],
    [22, 0, 0, -14]
  );

  const primaryHref = isAuthenticated ? "/dashboard" : "/signup";

  const scrollToSection = useCallback(
    (section: LandingSectionId) => {
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";

      if (section === "top") {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      if (section === "cta") {
        closingRef.current?.scrollIntoView({ behavior, block: "start" });
        return;
      }

      if (reduced) {
        document
          .getElementById(section)
          ?.scrollIntoView({ behavior, block: "start" });
        return;
      }

      const trackEl = trackRef.current;
      if (!trackEl) return;

      const trackTop = trackEl.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, trackEl.scrollHeight - window.innerHeight);
      const ratio = SECTION_SCROLL_RATIOS[section];
      window.scrollTo({
        top: Math.round(trackTop + scrollable * ratio),
        behavior,
      });
    },
    [reduced]
  );

  useEffect(() => {
    function handleSectionEvent(event: Event) {
      const detail = (event as CustomEvent<{ section?: LandingSectionId }>).detail;
      if (detail?.section) {
        scrollToSection(detail.section);
      }
    }

    function handleHash() {
      const raw = window.location.hash.replace(/^#/, "");
      if (raw === "features" || raw === "about" || raw === "privacy") {
        scrollToSection(raw);
      }
    }

    window.addEventListener("stylo:scroll-section", handleSectionEvent);
    window.addEventListener("hashchange", handleHash);

    if (window.location.hash) {
      const timer = window.setTimeout(handleHash, 120);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("stylo:scroll-section", handleSectionEvent);
        window.removeEventListener("hashchange", handleHash);
      };
    }

    return () => {
      window.removeEventListener("stylo:scroll-section", handleSectionEvent);
      window.removeEventListener("hashchange", handleHash);
    };
  }, [scrollToSection]);

  function handleScrollBackUp() {
    scrollToSection("top");
  }

  // Accessible non-motion fallback shows all 4 chapters cleanly stacked
  if (reduced) {
    return (
      <div className="w-full bg-[#070606] text-white">
        <section className="relative flex min-h-screen items-center overflow-hidden px-6 py-28 sm:px-10 lg:px-14">
          <Image
            src="/images/landing/wardrobe-doorway.jpg"
            alt="Luxury warm-lit walk-in wardrobe doorway"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/20" />
          <div className="relative z-10 mx-auto w-full max-w-7xl">
            <div className="max-w-lg space-y-5">
              <div className="inline-flex items-center rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5">
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBE1CC]">
                  Personal AI Stylist
                </span>
              </div>
              <h1 className="font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                Your Style,
                <br />
                Decided for You
              </h1>
              <p className="max-w-md text-base font-medium leading-relaxed text-white/90">
                Your personal AI-powered stylist that turns everyday outfit
                decisions into effortless style.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-white/75">
                Stylo learns your Style DNA and builds outfits from the clothes
                you already own, tailored to your weather, occasion, and plans.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={primaryHref}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#EBE1CC] px-6 py-3 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_12px_32px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0]"
                >
                  {isAuthenticated ? "Open Dashboard" : "Create your account"}
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/30 px-5 py-3 text-xs font-medium tracking-wide text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10"
                >
                  Explore features
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-14 px-6 py-20 sm:px-10">
          <div id="features" className="scroll-mt-24 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F3DFC1]">
              01 · Features
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">
              Your closet, <span className="font-editorial italic font-normal text-[#F3DFC1]">awakened.</span>
            </h2>
            <div className="grid gap-x-8 gap-y-4 border-t border-white/15 pt-4 sm:grid-cols-2">
              {FEATURE_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="space-y-0.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/80">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="about" className="scroll-mt-24 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F3DFC1]">
              02 · About Stylo
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">
              Wear more of <span className="font-editorial italic font-normal text-[#F3DFC1]">what you love.</span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-white/80">
              Built for Indian &amp; global wardrobes — from sarees and kurtas to
              everyday denim, with zero guesswork.
            </p>
          </div>

          <div id="privacy" className="scroll-mt-24 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F3DFC1]">
              03 · Privacy
            </p>
            <h2 className="text-3xl font-semibold tracking-tight">
              Private by design. <span className="font-editorial italic font-normal text-[#F3DFC1]">Yours always.</span>
            </h2>
            <div className="grid gap-x-8 gap-y-4 border-t border-white/15 pt-4 sm:grid-cols-3">
              {PRIVACY_PILLARS.map((item) => (
                <div key={item.title} className="space-y-0.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/80">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="relative w-full bg-[#070606] text-white">
      {/* =====================================================================
          STICKY FORWARD WALK-IN WARDROBE EXPERIENCE (520vh track -> 100vh stage)
          ===================================================================== */}
      <section
        ref={trackRef}
        aria-label="Walk-in wardrobe experience"
        className="relative h-[520vh] w-full"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#070606]">
          {/* ANGLE 1: Walnut Doorway Threshold (straight forward dolly — LCP image) */}
          <motion.div
            style={{
              scale: angle1Scale,
              opacity: angle1Opacity,
              transformOrigin: "50% 48%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-doorway.jpg"
              alt="Open walnut doorway looking into a warm-lit walk-in wardrobe"
              fill
              priority
              quality={80}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* ANGLE 2: Inside Center Corridor (straight forward dolly) */}
          <motion.div
            style={{
              scale: angle2Scale,
              opacity: angle2Opacity,
              transformOrigin: "50% 47%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-inside.jpg"
              alt="Inside the illuminated center aisle of the walk-in wardrobe"
              fill
              loading="lazy"
              quality={75}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* ANGLE 3: Distinct Diagonal Interior Perspective (forward glide toward mirror & bench) */}
          <motion.div
            style={{
              scale: angle3Scale,
              opacity: angle3Opacity,
              transformOrigin: "56% 46%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-angle.jpg"
              alt="Angled interior view across hanging garments, bouclé bench, and backlit mirror"
              fill
              loading="lazy"
              quality={75}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* ANGLE 4: Deep Mirror Sanctuary Arrival (forward approach to illuminated niche & mirror) */}
          <motion.div
            style={{
              scale: angle4Scale,
              opacity: angle4Opacity,
              transformOrigin: "52% 48%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/landing/wardrobe-sanctuary.jpg"
              alt="Close architectural view of the backlit full-length mirror and glowing display shelves"
              fill
              loading="lazy"
              quality={75}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* Clean architectural lighting scrims (top nav legibility + soft edge framing) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/75 via-black/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
          />
          {/* Soft directional atmospheric scrims so cardless typography stays crisp */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: heroOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/80 via-black/40 to-transparent sm:w-3/4 lg:w-3/5"
          />
          <motion.div
            aria-hidden="true"
            style={{ opacity: featuresOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/82 via-black/48 to-transparent sm:w-4/5 lg:w-2/3"
          />
          <motion.div
            aria-hidden="true"
            style={{ opacity: aboutOpacity }}
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-full bg-gradient-to-l from-black/82 via-black/48 to-transparent sm:w-4/5 lg:w-2/3"
          />
          <motion.div
            aria-hidden="true"
            style={{ opacity: privacyOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/82 via-black/48 to-transparent sm:w-4/5 lg:w-2/3"
          />

          {/* =================================================================
              STOP 1: OPENING HERO (0% -> 18%, left-aligned)
              ================================================================= */}
          <motion.div
            style={{ opacity: heroOpacity, y: heroY }}
            aria-hidden={activeStop !== 0}
            className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-center px-6 sm:px-10 lg:px-14 ${
              activeStop === 0 ? "z-30" : "z-10"
            }`}
          >
            <div
              className={`max-w-lg space-y-5 ${
                activeStop === 0 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="inline-flex items-center rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 backdrop-blur-md">
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBE1CC]">
                  Personal AI Stylist
                </span>
              </div>

              <h1 className="font-sans text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]">
                Your Style,
                <br />
                Decided for You
              </h1>

              <p className="max-w-md text-sm font-medium leading-relaxed text-white/90 sm:text-base">
                Your personal AI-powered stylist that turns everyday outfit
                decisions into effortless style.
              </p>

              <p className="max-w-md text-sm leading-relaxed text-white/75">
                Stylo learns your Style DNA and builds outfits from the clothes
                you already own, tailored to your weather, occasion, and plans.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={primaryHref}
                  tabIndex={activeStop === 0 ? 0 : -1}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#EBE1CC] px-6 py-3 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_12px_32px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0] active:scale-[0.98]"
                >
                  {isAuthenticated ? "Open Dashboard" : "Create your account"}
                </Link>
                <button
                  type="button"
                  tabIndex={activeStop === 0 ? 0 : -1}
                  onClick={() => scrollToSection("features")}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/35 px-5 py-3 text-xs font-medium tracking-wide text-white backdrop-blur-md transition-all duration-200 hover:border-white/50 hover:bg-white/15 active:scale-[0.98]"
                >
                  Explore features
                </button>
              </div>
            </div>
          </motion.div>

          {/* Bottom-center "SCROLL TO BEGIN" cue */}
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

          {/* =================================================================
              STOP 2: FEATURES (22% -> 49%, Compact editorial typography)
              ================================================================= */}
          <motion.div
            style={{ opacity: featuresOpacity, y: featuresY }}
            aria-hidden={activeStop !== 1}
            className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-center justify-start px-6 sm:px-10 lg:px-14 ${
              activeStop === 1 ? "z-30" : "z-10"
            }`}
          >
            <div
              className={`max-w-md space-y-5 ${
                activeStop === 1 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F3DFC1]/30 bg-black/40 px-3 py-1 backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#F3DFC1]" aria-hidden="true" />
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#F3DFC1]">
                  01 · Features
                </span>
              </div>

              <h2 className="font-sans text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.65rem]">
                Your closet,
                <br />
                <span className="font-editorial italic font-normal text-[#F3DFC1]">
                  awakened.
                </span>
              </h2>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 border-t border-white/15 pt-4">
                {FEATURE_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="space-y-0.5">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-snug text-white/80">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  tabIndex={activeStop === 1 ? 0 : -1}
                  onClick={() => scrollToSection("about")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F3DFC1] transition-opacity hover:opacity-80"
                >
                  Next · About
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* =================================================================
              STOP 3: ABOUT STYLO (50% -> 75%, Compact right editorial typography)
              ================================================================= */}
          <motion.div
            style={{ opacity: aboutOpacity, y: aboutY }}
            aria-hidden={activeStop !== 2}
            className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-center justify-end px-6 sm:px-10 lg:px-14 ${
              activeStop === 2 ? "z-30" : "z-10"
            }`}
          >
            <div
              className={`max-w-md space-y-5 ${
                activeStop === 2 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="inline-flex items-center rounded-full border border-[#F3DFC1]/30 bg-black/40 px-3 py-1 backdrop-blur-md">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#F3DFC1]">
                  02 · About Stylo
                </span>
              </div>

              <h2 className="font-sans text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.65rem]">
                Wear more of
                <br />
                <span className="font-editorial italic font-normal text-[#F3DFC1]">
                  what you love.
                </span>
              </h2>

              <p className="max-w-sm text-xs leading-relaxed text-white/85 sm:text-sm">
                Effortless daily styling from your real wardrobe — without
                generic trends or impulse buys.
              </p>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/15 pt-4">
                <div className="space-y-0.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                    Indian &amp; Global
                  </h3>
                  <p className="text-xs leading-snug text-white/80">
                    Sarees, kurtis, denim &amp; tailored looks.
                  </p>
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                    Honest Styling
                  </h3>
                  <p className="text-xs leading-snug text-white/80">
                    Real closet logic. Zero guesswork.
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  tabIndex={activeStop === 2 ? 0 : -1}
                  onClick={() => scrollToSection("privacy")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F3DFC1] transition-opacity hover:opacity-80"
                >
                  Next · Privacy
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* =================================================================
              STOP 4: PRIVACY & CONTROL (76% -> 99%, Compact left editorial typography)
              ================================================================= */}
          <motion.div
            style={{ opacity: privacyOpacity, y: privacyY }}
            aria-hidden={activeStop !== 3}
            className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-center justify-start px-6 sm:px-10 lg:px-14 ${
              activeStop === 3 ? "z-30" : "z-10"
            }`}
          >
            <div
              className={`max-w-md space-y-5 ${
                activeStop === 3 ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="inline-flex items-center rounded-full border border-[#F3DFC1]/30 bg-black/40 px-3 py-1 backdrop-blur-md">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#F3DFC1]">
                  03 · Privacy
                </span>
              </div>

              <h2 className="font-sans text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.65rem]">
                Private by design.
                <br />
                <span className="font-editorial italic font-normal text-[#F3DFC1]">
                  Yours always.
                </span>
              </h2>

              <div className="space-y-3 border-t border-white/15 pt-4">
                {PRIVACY_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div key={pillar.title} className="flex items-start gap-3">
                      <Icon
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F3DFC1]"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DFC1]">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-white/80">
                          {pillar.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  tabIndex={activeStop === 3 ? 0 : -1}
                  onClick={() => scrollToSection("cta")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F3DFC1] transition-opacity hover:opacity-80"
                >
                  Get started
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          POST-HERO OBSIDIAN CLOSING SECTION (Unpins cleanly into #070606)
          ===================================================================== */}
      <section
        ref={closingRef}
        className="relative flex min-h-[82vh] items-center justify-center bg-[#070606] px-6 py-28 text-center"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-6">
          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBE1CC]">
              Stylo · Your Personal AI Stylist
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
              href={isAuthenticated ? "/wardrobe" : "/signup"}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#EBE1CC] px-7 py-3.5 text-xs font-semibold tracking-wide text-[#141210] shadow-[0_14px_38px_-8px_rgba(235,225,204,0.45)] transition-all duration-200 hover:bg-[#f6efe0] hover:shadow-[0_16px_42px_-6px_rgba(235,225,204,0.6)]"
            >
              {isAuthenticated ? "Enter Wardrobe" : "Start Free with Stylo"}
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
