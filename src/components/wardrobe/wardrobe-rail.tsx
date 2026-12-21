"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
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

function getGarmentDimensions(category: WardrobeCategory): {
  sizeClass: string;
  overlapClass: string;
} {
  switch (category) {
    case "bottoms":
    case "ethnic_bottoms":
      return {
        sizeClass: "h-[224px] w-[144px] sm:h-[260px] sm:w-[166px]",
        overlapClass: "-mt-[8px]",
      };
    case "dresses":
    case "saree":
    case "lehenga":
    case "kurta":
    case "indo_western":
      return {
        sizeClass: "h-[232px] w-[152px] sm:h-[268px] sm:w-[176px]",
        overlapClass: "-mt-[16px]",
      };
    case "accessories":
    case "footwear":
      return {
        sizeClass: "h-[176px] w-[118px] sm:h-[204px] sm:w-[136px]",
        overlapClass: "-mt-[6px]",
      };
    default:
      // tops, kurti, outerwear, activewear
      return {
        sizeClass: "h-[198px] w-[152px] sm:h-[228px] sm:w-[178px]",
        overlapClass: "-mt-[18px]",
      };
  }
}

/**
 * Stationary chrome hook looping over the brushed-metal rod.
 * Stays aligned to the rod while the hanger body and garment swivel beneath it.
 */
function RodHook({ uid, kind }: { uid: string; kind: HangerKind }) {
  if (kind === "hook") {
    return (
      <svg
        viewBox="0 0 28 42"
        className="pointer-events-none relative z-20 h-[36px] w-[24px] shrink-0 overflow-visible sm:h-[40px] sm:w-[26px]"
        aria-hidden="true"
      >
        <path
          d="M14 2 C19 2 19 10 14 13 L14 31 C14 37 8 37 8 33 C8 29.5 11.5 29 13 30.5"
          fill="none"
          stroke="#d2ccc4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M14 2 C19 2 19 10 14 13 L14 31 C14 37 8 37 8 33 C8 29.5 11.5 29 13 30.5"
          fill="none"
          stroke="#8d877f"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 20 26"
      className="pointer-events-none relative z-20 h-[24px] w-[18px] shrink-0 overflow-visible sm:h-[26px] sm:w-[20px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rod-hook-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6c6760" />
          <stop offset="50%" stopColor="#dedad3" />
          <stop offset="100%" stopColor="#5c5750" />
        </linearGradient>
      </defs>
      <path
        d="M10 1.5 C16.5 1.5 17 10 11 13.5 C9.6 14.3 10 17 10 25"
        fill="none"
        stroke={`url(#rod-hook-${uid})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Curved natural-oak coat hanger shoulders (swivels in 3D together with the cloth).
 */
function WoodenCoatBody({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 150 38"
      className="pointer-events-none relative z-0 -mt-[2px] h-[32px] w-[134px] shrink-0 overflow-visible sm:h-[36px] sm:w-[150px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wood-coat-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e5c49b" />
          <stop offset="50%" stopColor="#c79a6d" />
          <stop offset="100%" stopColor="#9e7249" />
        </linearGradient>
      </defs>
      {/* Solid wood neck block (always visible cleanly even from the side profile) */}
      <rect
        x="69"
        y="0"
        width="12"
        height="11"
        rx="2"
        fill="#a97b50"
      />
      <path
        d="M75 5 C61 7 32 20 13 29 C8 31.5 10 37 17 36.5 L40 34 C55 26 66 21 75 21 C84 21 95 26 110 34 L133 36.5 C140 37 142 31.5 137 29 C118 20 89 7 75 5 Z"
        fill={`url(#wood-coat-${uid})`}
        stroke="#855e3b"
        strokeWidth="0.7"
      />
      <path
        d="M16 29.5 C34 21 61 9 75 7.5 C89 9 116 21 134 29.5"
        fill="none"
        stroke="rgba(255,248,236,0.5)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Natural-oak trouser clip bar (swivels in 3D together with pants/jeans).
 */
function WoodenClipBody({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 150 36"
      className="pointer-events-none relative z-20 -mt-[2px] h-[32px] w-[134px] shrink-0 overflow-visible sm:h-[34px] sm:w-[150px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wood-bar-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d8a977" />
          <stop offset="55%" stopColor="#b88655" />
          <stop offset="100%" stopColor="#926339" />
        </linearGradient>
        <linearGradient id={`metal-clip-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8f8d8a" />
          <stop offset="45%" stopColor="#e8e6e2" />
          <stop offset="100%" stopColor="#777470" />
        </linearGradient>
      </defs>
      <path
        d="M22 14 L22 22 L128 22 L128 14"
        fill="none"
        stroke="#8d8983"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect
        x="14"
        y="5"
        width="122"
        height="10"
        rx="2"
        fill={`url(#wood-bar-${uid})`}
        stroke="#845a34"
        strokeWidth="0.7"
      />
      <rect
        x="30"
        y="17"
        width="10"
        height="17"
        rx="1.5"
        fill={`url(#metal-clip-${uid})`}
        stroke="#6b6864"
        strokeWidth="0.7"
      />
      <rect
        x="110"
        y="17"
        width="10"
        height="17"
        rx="1.5"
        fill={`url(#metal-clip-${uid})`}
        stroke="#6b6864"
        strokeWidth="0.7"
      />
    </svg>
  );
}

/**
 * Clean boutique clothing rail:
 *  - Clothes hang realistically sideways on the brushed-metal rod showing only
 *    the slim draped side profile of each garment at rest.
 *  - Hovering or focusing any piece smoothly parts neighboring garments aside
 *    and swivels the hanger + cloth face-forward (rotateY: 74deg -> 0deg) to
 *    reveal the entire garment cleanly.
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
      className="relative overflow-hidden bg-white py-6 sm:py-8"
    >
      {/* Minimal top studio header */}
      <div className="relative z-10 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
        <span className="font-semibold text-foreground">On the rail</span>
        <span className="h-3 w-px bg-foreground/20" aria-hidden="true" />
        <span>
          {filterLabel} / {loading ? "LOADING" : countLabel}
        </span>
      </div>

      {/* Horizontal wall-mounted brushed-metal rod + side-hanging garments */}
      <div
        className="relative z-10 mt-7 sm:mt-9"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Realistic wall-mounted clothing rod */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto max-w-5xl px-2 sm:px-0"
        >
          <div className="absolute inset-x-10 top-[10px] h-3 rounded-full bg-black/[0.06] blur-md sm:inset-x-12" />

          {/* Left wall mount */}
          <div className="absolute left-0 top-1/2 z-10 flex -translate-y-1/2 items-center sm:-left-1">
            <div className="h-7 w-2 rounded-sm bg-gradient-to-b from-[#d8d2ca] via-[#b8b1a8] to-[#8f887f] shadow-[1px_1px_3px_rgba(40,28,18,0.22)]" />
            <div className="h-[14px] w-4 rounded-r-[3px] bg-gradient-to-b from-[#ece8e2] via-[#d2ccc4] to-[#a9a29a] shadow-[0_2px_3px_rgba(40,28,18,0.16)]" />
          </div>

          {/* Right wall mount */}
          <div className="absolute right-0 top-1/2 z-10 flex -translate-y-1/2 flex-row-reverse items-center sm:-right-1">
            <div className="h-7 w-2 rounded-sm bg-gradient-to-b from-[#d8d2ca] via-[#b8b1a8] to-[#8f887f] shadow-[-1px_1px_3px_rgba(40,28,18,0.22)]" />
            <div className="h-[14px] w-4 rounded-l-[3px] bg-gradient-to-b from-[#ece8e2] via-[#d2ccc4] to-[#a9a29a] shadow-[0_2px_3px_rgba(40,28,18,0.16)]" />
          </div>

          {/* Cylindrical brushed-steel rod */}
          <div className="relative mx-5 sm:mx-6">
            <div className="h-[11px] w-full rounded-full bg-gradient-to-b from-[#f6f4f0] via-[#dad5ce] to-[#a7a098] shadow-[0_4px_10px_rgba(30,24,18,0.16)] ring-1 ring-black/[0.04]" />
            <div className="absolute inset-x-4 top-[2px] h-[2.5px] rounded-full bg-white/80" />
          </div>
        </div>

        {/* Side-hanging garment rail stage with clean 3D perspective */}
        <div
          className="relative mx-auto -mt-[9px] max-w-5xl overflow-x-auto pb-6 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ perspective: "1400px" }}
        >
          {loading ? (
            <div className="flex min-h-[260px] items-start justify-center gap-3 px-12 sm:min-h-[300px] sm:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center opacity-55"
                >
                  <div className="h-6 w-[2px] bg-[#b5aea5]" />
                  <div className="h-2.5 w-3 rounded-xs bg-[#b5895e]/70" />
                  <div className="mt-1 h-48 w-9 animate-pulse rounded-b-sm bg-[#ebe7e1] sm:h-56 sm:w-10" />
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
              className="flex min-h-[290px] w-max min-w-full items-start justify-center px-24 sm:min-h-[330px] sm:px-28"
              role="list"
            >
              {railItems.map((item, idx) => {
                const isActive = activeIndex === idx;
                const hasActive = activeIndex !== null;
                const hangerKind = getHangerKind(item.category);
                const { sizeClass, overlapClass } = getGarmentDimensions(
                  item.category
                );

                // Part neighboring garments cleanly left/right to frame the revealed full cloth
                let shiftX = 0;
                if (hasActive && !isActive && !reduced) {
                  const distance = idx - activeIndex;
                  const direction = distance < 0 ? -1 : 1;
                  shiftX =
                    direction * (Math.abs(distance) === 1 ? 78 : 66);
                }

                return (
                  <motion.li
                    key={item.id}
                    layout={!reduced}
                    animate={
                      reduced
                        ? undefined
                        : {
                            x: shiftX,
                            zIndex: isActive ? 40 : 10,
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 230,
                      damping: 26,
                      mass: 0.75,
                    }}
                    className={cn(
                      "relative flex w-[46px] shrink-0 flex-col items-center sm:w-[54px]",
                      isActive ? "z-40" : "z-10"
                    )}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <Link
                      href={`/wardrobe/${item.id}`}
                      onFocus={() => setActiveIndex(idx)}
                      onBlur={() => setActiveIndex(null)}
                      aria-label={`${item.name} — ${WARDROBE_CATEGORY_LABELS[item.category]}, ${item.color}, ${WARDROBE_STATUS_LABELS[item.status]}`}
                      className="group relative flex w-full flex-col items-center focus-visible:outline-none"
                    >
                      {/* Stationary chrome hook gripping the horizontal rod */}
                      <RodHook uid={item.id} kind={hangerKind} />

                      {/* Swiveling hanger + garment: slim side-profile at rest, full face-forward cloth on hover */}
                      <motion.div
                        animate={
                          reduced
                            ? {
                                scale: isActive ? 1.06 : 1,
                              }
                            : {
                                rotateY: isActive ? 0 : 64,
                                scale: isActive ? 1.08 : hasActive ? 0.94 : 0.98,
                                y: isActive ? 4 : 0,
                                opacity: isActive ? 1 : hasActive ? 0.62 : 0.98,
                              }
                        }
                        transition={{
                          rotateY: {
                            type: "spring",
                            stiffness: 185,
                            damping: 22,
                            mass: 0.85,
                          },
                          scale: {
                            type: "spring",
                            stiffness: 220,
                            damping: 24,
                          },
                          y: {
                            type: "spring",
                            stiffness: 220,
                            damping: 24,
                          },
                          opacity: { duration: 0.2 },
                        }}
                        style={{
                          transformStyle: "preserve-3d",
                          transformOrigin: "top center",
                        }}
                        className="flex flex-col items-center"
                      >
                        {/* Swiveling wooden hanger body */}
                        {hangerKind === "clip" ? (
                          <WoodenClipBody uid={item.id} />
                        ) : hangerKind === "coat" ? (
                          <WoodenCoatBody uid={item.id} />
                        ) : null}

                        {/* Pure hanging garment — slim side edge at rest, unfolds smoothly to full cloth on hover */}
                        <motion.div
                          animate={
                            reduced
                              ? undefined
                              : {
                                  clipPath: isActive
                                    ? "inset(0% 0% 0% 0%)"
                                    : "inset(0% 18% 0% 18%)",
                                }
                          }
                          transition={{
                            duration: 0.34,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={cn(
                            "relative z-10 bg-transparent",
                            sizeClass,
                            overlapClass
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
                                ? "drop-shadow(0 18px 20px rgba(34, 24, 16, 0.22))"
                                : "drop-shadow(4px 8px 10px rgba(34, 24, 16, 0.14)) brightness(0.97)",
                            }}
                          />
                        </motion.div>
                      </motion.div>

                      {/* Soft floor shadow grounding the hanging garment */}
                      <motion.div
                        aria-hidden="true"
                        animate={
                          reduced
                            ? undefined
                            : {
                                scaleX: isActive ? 1.15 : 0.28,
                                opacity: isActive ? 0.18 : 0.12,
                              }
                        }
                        transition={{ duration: 0.25 }}
                        className="mt-3 h-2 w-24 rounded-full bg-black blur-md"
                      />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Ultra-clean minimalist caption below the rail */}
      <div className="relative z-10 mt-1 flex flex-col items-center text-center">
        <div className="min-h-[40px]">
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
                <p className="text-sm font-medium text-foreground">
                  {activeItem.name}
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
                  Hover any garment to turn it open. Click to inspect.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4">
          {activeItem ? (
            <Link
              href={`/wardrobe/${activeItem.id}`}
              className="inline-flex items-center gap-1.5 border border-border bg-white px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted/40"
            >
              <span>Inspect piece</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/wardrobe/add"
              className="inline-flex items-center gap-1.5 border border-border bg-white px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted/40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to rail</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 opacity-60"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
