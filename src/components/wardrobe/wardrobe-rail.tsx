"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import {
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUS_LABELS,
  type WardrobeCategory,
  type WardrobeItem,
  type WardrobeStatus,
} from "@/types/domain";
import { cn } from "@/utils/cn";

interface WardrobeRailProps {
  items: WardrobeItem[];
  totalCount: number;
  loading?: boolean;
  activeCategory?: WardrobeCategory | "all";
  activeStatus?: WardrobeStatus | "all";
  favoritesOnly?: boolean;
}

type HangerKind = "coat" | "clip" | "hook";

function getHangerKind(category: WardrobeCategory): HangerKind {
  if (category === "bottoms" || category === "ethnic_bottoms") {
    return "clip";
  }
  if (category === "accessories" || category === "footwear") {
    return "hook";
  }
  return "coat";
}

function getGarmentFrameClasses(category: WardrobeCategory): string {
  switch (category) {
    case "bottoms":
    case "ethnic_bottoms":
      return "h-[230px] w-[142px] sm:h-[268px] sm:w-[166px] -mt-[10px]";
    case "dresses":
    case "saree":
    case "lehenga":
    case "kurta":
    case "indo_western":
      return "h-[228px] w-[150px] sm:h-[264px] sm:w-[176px] -mt-[20px]";
    case "accessories":
    case "footwear":
      return "h-[184px] w-[114px] sm:h-[214px] sm:w-[132px] -mt-[10px]";
    default:
      // tops, kurti, outerwear, activewear
      return "h-[196px] w-[154px] sm:h-[228px] sm:w-[180px] -mt-[22px]";
  }
}

/**
 * Curved natural-oak wooden coat hanger with slim chrome hook (for tops, dresses,
 * outerwear, kurtas, sarees, etc.).
 */
function WoodenCoatHanger({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 150 62"
      className="pointer-events-none relative z-0 h-[56px] w-[134px] shrink-0 overflow-visible sm:h-[62px] sm:w-[150px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wood-coat-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8c8a0" />
          <stop offset="48%" stopColor="#cfa376" />
          <stop offset="100%" stopColor="#a97c52" />
        </linearGradient>
        <linearGradient id={`hook-coat-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6f6a64" />
          <stop offset="50%" stopColor="#d8d4ce" />
          <stop offset="100%" stopColor="#5b5650" />
        </linearGradient>
      </defs>

      {/* Chrome wire hook looping cleanly over the horizontal rail */}
      <path
        d="M75 2 C82 2 83 11 76 14.5 C74.4 15.4 75 18 75 26"
        fill="none"
        stroke={`url(#hook-coat-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Sculpted curved wooden hanger shoulders */}
      <path
        d="M75 25 C61 27 32 42 13 51 C8 53.5 10 59 17 58.5 L40 56 C55 48 66 43 75 43 C84 43 95 48 110 56 L133 58.5 C140 59 142 53.5 137 51 C118 42 89 27 75 25 Z"
        fill={`url(#wood-coat-${uid})`}
        stroke="#8d6541"
        strokeWidth="0.7"
        style={{ filter: "drop-shadow(0 2px 3px rgba(52, 31, 16, 0.2))" }}
      />

      {/* Subtle warm top bevel highlight along wooden arch */}
      <path
        d="M16 51.5 C34 43 61 29.5 75 27.5 C89 29.5 116 43 134 51.5"
        fill="none"
        stroke="rgba(255,248,236,0.5)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Horizontal natural-oak trouser bar with dual brushed-steel spring clips
 * clamping onto the waistband (for jeans, bottoms, ethnic bottoms).
 */
function WoodenClipHanger({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 150 62"
      className="pointer-events-none relative z-20 h-[56px] w-[134px] shrink-0 overflow-visible sm:h-[62px] sm:w-[150px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wood-bar-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d9aa78" />
          <stop offset="55%" stopColor="#b98756" />
          <stop offset="100%" stopColor="#94653b" />
        </linearGradient>
        <linearGradient id={`metal-clip-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8f8d8a" />
          <stop offset="45%" stopColor="#e8e6e2" />
          <stop offset="100%" stopColor="#777470" />
        </linearGradient>
      </defs>

      {/* Chrome wire hook looping over the rail */}
      <path
        d="M75 2 C82 2 83 11 76 14.5 C74.4 15.4 75 18 75 30"
        fill="none"
        stroke={`url(#metal-clip-${uid})`}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Lower wire clip rod */}
      <path
        d="M21 39 L21 48 L129 48 L129 39"
        fill="none"
        stroke="#8d8983"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Horizontal solid wood trouser bar */}
      <rect
        x="14"
        y="30"
        width="122"
        height="10"
        rx="2"
        fill={`url(#wood-bar-${uid})`}
        stroke="#855a34"
        strokeWidth="0.7"
        style={{ filter: "drop-shadow(0 2px 3px rgba(52, 31, 16, 0.22))" }}
      />
      <line
        x1="16"
        y1="32"
        x2="134"
        y2="32"
        stroke="rgba(255,244,228,0.45)"
        strokeWidth="1"
      />

      {/* Left steel trouser clip */}
      <g style={{ filter: "drop-shadow(0 2px 2px rgba(30,22,16,0.22))" }}>
        <rect
          x="29"
          y="42"
          width="11"
          height="19"
          rx="1.5"
          fill={`url(#metal-clip-${uid})`}
          stroke="#6b6864"
          strokeWidth="0.7"
        />
        <line x1="31" y1="53" x2="38" y2="53" stroke="#66635f" strokeWidth="1" />
      </g>

      {/* Right steel trouser clip */}
      <g style={{ filter: "drop-shadow(0 2px 2px rgba(30,22,16,0.22))" }}>
        <rect
          x="110"
          y="42"
          width="11"
          height="19"
          rx="1.5"
          fill={`url(#metal-clip-${uid})`}
          stroke="#6b6864"
          strokeWidth="0.7"
        />
        <line x1="112" y1="53" x2="119" y2="53" stroke="#66635f" strokeWidth="1" />
      </g>
    </svg>
  );
}

/**
 * Minimalist matte white/satin S-hook suspended cleanly from the rail
 * (for bags, accessories, footwear).
 */
function MinimalistSHook() {
  return (
    <svg
      viewBox="0 0 40 52"
      className="pointer-events-none relative z-10 h-[44px] w-[34px] shrink-0 overflow-visible sm:h-[50px] sm:w-[38px]"
      aria-hidden="true"
    >
      <path
        d="M20 2 C25 2 25 10 20 13 L20 35 C20 42 13 42 13 37 C13 33 17 32 19 34"
        fill="none"
        stroke="#ece9e4"
        strokeWidth="3.2"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 1px 2px rgba(52,36,24,0.28))" }}
      />
      <path
        d="M20 2 C25 2 25 10 20 13 L20 35 C20 42 13 42 13 37 C13 33 17 32 19 34"
        fill="none"
        stroke="#c5bfb7"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Interactive front-facing boutique clothing rail:
 *  - Garments hang flat & front-facing directly on tailored hangers:
 *      • Wooden coat hangers for tops, dresses, outerwear & ethnic pieces
 *      • Wooden clip-bar hangers clamping waistbands for bottoms & jeans
 *      • Minimalist S-hooks for bags & accessories
 *  - Zero cards, borders, or frames around garments — pure clothing silhouettes
 *    gently layered along a sleek horizontal satin rail.
 *  - Hovering brings a piece forward with a natural gentle hanger sway while
 *    neighboring items smoothly part aside.
 */
export function WardrobeRail({
  items,
  totalCount,
  loading = false,
  activeCategory = "all",
  activeStatus = "all",
  favoritesOnly = false,
}: WardrobeRailProps) {
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const railItems = items.slice(0, 12);
  const activeItem =
    activeIndex !== null ? (railItems[activeIndex] ?? null) : null;

  const filterLabel = favoritesOnly
    ? "FAVORITES"
    : activeCategory !== "all"
      ? WARDROBE_CATEGORY_LABELS[activeCategory].toUpperCase()
      : activeStatus !== "all"
        ? WARDROBE_STATUS_LABELS[activeStatus].toUpperCase()
        : "YOUR WARDROBE";

  const countLabel = `${totalCount} ${totalCount === 1 ? "PIECE" : "PIECES"}`;

  return (
    <section
      aria-label="Interactive clothing rail"
      className="relative overflow-hidden py-5 sm:py-7"
    >
      {/* Minimal top studio header: ON THE RAIL | FILTER / COUNT */}
      <div className="relative z-10 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
        <span className="font-semibold text-foreground">On the rail</span>
        <span className="h-3 w-px bg-foreground/20" aria-hidden="true" />
        <span>
          {filterLabel} / {loading ? "LOADING" : countLabel}
        </span>
      </div>

      {/* Horizontal wardrobe rod + front-facing hanging outfits */}
      <div
        className="relative z-10 mt-7 sm:mt-9"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Realistic wall-mounted clothing rod */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto max-w-5xl px-2 sm:px-0"
        >
          {/* Soft wall shadow beneath the rod */}
          <div className="absolute inset-x-10 top-[10px] h-3 rounded-full bg-[#3a2414]/10 blur-md sm:inset-x-12" />

          {/* Left wall mount */}
          <div className="absolute left-0 top-1/2 z-10 flex -translate-y-1/2 items-center sm:-left-1">
            <div className="h-7 w-2 rounded-sm bg-gradient-to-b from-[#d8d2ca] via-[#b8b1a8] to-[#8f887f] shadow-[1px_1px_3px_rgba(40,28,18,0.25)]" />
            <div className="h-[14px] w-4 rounded-r-[3px] bg-gradient-to-b from-[#ece8e2] via-[#d2ccc4] to-[#a9a29a] shadow-[0_2px_3px_rgba(40,28,18,0.18)]" />
          </div>

          {/* Right wall mount */}
          <div className="absolute right-0 top-1/2 z-10 flex -translate-y-1/2 flex-row-reverse items-center sm:-right-1">
            <div className="h-7 w-2 rounded-sm bg-gradient-to-b from-[#d8d2ca] via-[#b8b1a8] to-[#8f887f] shadow-[-1px_1px_3px_rgba(40,28,18,0.25)]" />
            <div className="h-[14px] w-4 rounded-l-[3px] bg-gradient-to-b from-[#ece8e2] via-[#d2ccc4] to-[#a9a29a] shadow-[0_2px_3px_rgba(40,28,18,0.18)]" />
          </div>

          {/* Cylindrical metal rod */}
          <div className="relative mx-5 sm:mx-6">
            <div className="h-[12px] w-full rounded-full bg-gradient-to-b from-[#f6f3ee] via-[#d9d4cc] to-[#a39c94] shadow-[0_5px_10px_rgba(52,34,20,0.2)] ring-1 ring-black/[0.04]" />
            <div className="absolute inset-x-4 top-[2px] h-[3px] rounded-full bg-white/75" />
            <div className="absolute inset-x-6 bottom-[2px] h-[2px] rounded-full bg-black/[0.06]" />
          </div>
        </div>

        {/* Garment hangers stage */}
        <div className="relative mx-auto -mt-[10px] max-w-5xl overflow-x-auto pb-5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {loading ? (
            <div className="flex min-h-[260px] items-start justify-center gap-2 px-8 sm:min-h-[300px] sm:gap-4">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center opacity-55"
                >
                  <div className="h-7 w-[2px] bg-[#b5aea5]" />
                  <div className="h-3 w-20 rounded-t-full bg-[#cba074]/70" />
                  <div className="mt-1 h-48 w-28 animate-pulse rounded-b-xl bg-accent/60 sm:h-56 sm:w-32" />
                </div>
              ))}
            </div>
          ) : railItems.length === 0 ? (
            <div className="flex min-h-[210px] flex-col items-center justify-center px-6 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                Your rail is currently clear.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add clothing items or clear active filters to hang pieces on the
                rail.
              </p>
            </div>
          ) : (
            <ul
              className="flex min-h-[285px] w-max min-w-full items-start justify-center px-10 sm:min-h-[330px] sm:px-14"
              role="list"
            >
              {railItems.map((item, idx) => {
                const isActive = activeIndex === idx;
                const hasActive = activeIndex !== null;
                const hangerKind = getHangerKind(item.category);
                const frameClasses = getGarmentFrameClasses(item.category);

                // Gently part neighboring hangers left/right when inspecting a piece
                let shiftX = 0;
                if (hasActive && !isActive && !reduced) {
                  const distance = idx - activeIndex;
                  const direction = distance < 0 ? -1 : 1;
                  const magnitude = Math.abs(distance) === 1 ? 30 : 18;
                  shiftX = direction * magnitude;
                }

                // Natural layered depth: tops/outerwear sit slightly in front of bottoms
                const baseZ =
                  hangerKind === "clip" ? 10 : hangerKind === "coat" ? 16 : 20;

                return (
                  <motion.li
                    key={item.id}
                    layout={!reduced}
                    animate={
                      reduced
                        ? undefined
                        : {
                            x: shiftX,
                            zIndex: isActive ? 40 : baseZ,
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 250,
                      damping: 26,
                      mass: 0.75,
                    }}
                    className={cn(
                      "relative -mx-4 flex shrink-0 flex-col items-center sm:-mx-5",
                      isActive ? "z-40" : ""
                    )}
                    style={{ zIndex: isActive ? 40 : baseZ }}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <Link
                      href={`/wardrobe/${item.id}`}
                      onFocus={() => setActiveIndex(idx)}
                      onBlur={() => setActiveIndex(null)}
                      aria-label={`${item.name} — ${WARDROBE_CATEGORY_LABELS[item.category]}, ${item.color}, ${WARDROBE_STATUS_LABELS[item.status]}`}
                      className="group flex flex-col items-center focus-visible:outline-none"
                    >
                      {/* Whole hanger + garment swings gently from the rail pivot point */}
                      <motion.div
                        animate={
                          reduced
                            ? { scale: isActive ? 1.04 : 1 }
                            : {
                                scale: isActive ? 1.07 : hasActive ? 0.96 : 1,
                                rotate: isActive ? [0, -1.2, 0.6, 0] : 0,
                                opacity: isActive ? 1 : hasActive ? 0.8 : 1,
                              }
                        }
                        transition={{
                          scale: {
                            type: "spring",
                            stiffness: 240,
                            damping: 22,
                          },
                          rotate: {
                            duration: 0.55,
                            ease: "easeOut",
                          },
                          opacity: { duration: 0.2 },
                        }}
                        style={{ transformOrigin: "top center" }}
                        className="flex flex-col items-center"
                      >
                        {/* Category-matched hanger physically hooked onto the satin rail */}
                        {hangerKind === "clip" ? (
                          <WoodenClipHanger uid={item.id} />
                        ) : hangerKind === "hook" ? (
                          <MinimalistSHook />
                        ) : (
                          <WoodenCoatHanger uid={item.id} />
                        )}

                        {/* Pure front-facing hanging outfit — zero card, border, or box */}
                        <div
                          className={cn(
                            "relative z-10 bg-transparent",
                            frameClasses
                          )}
                        >
                          <Image
                            src={item.imageUrl}
                            alt={`${item.name} (${item.color})`}
                            fill
                            sizes="190px"
                            className="object-contain object-top mix-blend-multiply transition-all duration-300"
                            style={{
                              filter: isActive
                                ? "drop-shadow(0 18px 22px rgba(60, 32, 14, 0.28))"
                                : "drop-shadow(0 10px 14px rgba(60, 32, 14, 0.16))",
                            }}
                          />
                        </div>
                      </motion.div>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Whisper-minimal editorial caption & action below the hanging pieces */}
      <div className="relative z-10 mt-1 flex flex-col items-center text-center">
        <div className="min-h-[42px]">
          <AnimatePresence mode="wait">
            {activeItem ? (
              <motion.div
                key={activeItem.id}
                initial={reduced ? undefined : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-0.5"
              >
                <p className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-foreground">
                  <span>{activeItem.name}</span>
                  {activeItem.isFavorite ? (
                    <Heart
                      className="h-3.5 w-3.5 fill-current text-[var(--cta)]"
                      aria-label="Favorite"
                    />
                  ) : null}
                </p>
                <p className="text-xs capitalize text-muted-foreground">
                  {WARDROBE_CATEGORY_LABELS[activeItem.category]} ·{" "}
                  {activeItem.color} ·{" "}
                  {WARDROBE_STATUS_LABELS[activeItem.status]}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="default-caption"
                initial={reduced ? undefined : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-0.5"
              >
                <p className="text-sm font-medium text-foreground">
                  Your closet, hung to explore.
                </p>
                <p className="text-xs text-muted-foreground">
                  Hover any piece to bring it forward. Click to view details.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4">
          {activeItem ? (
            <Link
              href={`/wardrobe/${activeItem.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/85 px-4 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/40 hover:bg-white"
            >
              <span>Inspect piece</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/wardrobe/add"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/85 px-4 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/40 hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to rail</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
