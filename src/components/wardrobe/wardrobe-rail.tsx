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

/**
 * Interactive "On The Rail" hanging clothing rack inspired by boutique lookbooks.
 * Dynamically renders the user's real digital wardrobe items on walnut hangers
 * suspended from a brushed-steel rail:
 *  - At rest: garments hang angled in 3D side-profile along the rod.
 *  - On hover / keyboard focus: the focused garment swings face-forward (rotateY -> 0)
 *    while neighboring hangers smoothly part left and right to make room.
 *  - On click: navigates directly to `/wardrobe/[id]`.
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
      className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-b from-[#faf8f4] via-[#f6f3ed] to-[#ebe6dd] px-4 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] sm:px-8 sm:py-9"
    >
      {/* Subtle studio radial gallery lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_22%,rgba(255,255,255,0.85)_0%,transparent_68%)]"
      />

      {/* Minimal top studio header: ON THE RAIL | FILTER / COUNT */}
      <div className="relative z-10 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#5e564f]">
        <span className="font-semibold text-[#231d19]">On the rail</span>
        <span className="h-3 w-px bg-[#231d19]/20" aria-hidden="true" />
        <span>
          {filterLabel} / {loading ? "LOADING" : countLabel}
        </span>
      </div>

      {/* Horizontal brushed-chrome rail + dynamic hanging garments */}
      <div
        className="relative z-10 mt-7 sm:mt-9"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Brushed-steel rod with architectural left & right wall mounts */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto flex max-w-4xl items-center px-2 sm:px-4"
        >
          {/* Left wall bracket */}
          <div className="flex h-6 w-2.5 shrink-0 flex-col items-center justify-between rounded-[2px] border border-[#a9a49c] bg-gradient-to-b from-[#ece9e4] via-[#cac5bd] to-[#9f9a92] py-0.5 shadow-xs">
            <span className="h-1 w-1 rounded-full bg-[#77726a]" />
            <span className="h-1 w-1 rounded-full bg-[#77726a]" />
          </div>

          {/* Horizontal steel bar */}
          <div className="h-[5px] flex-1 bg-gradient-to-b from-[#f0ede8] via-[#b8b3aa] to-[#87827a] shadow-[0_3px_8px_rgba(30,24,18,0.18)]" />

          {/* Right wall bracket */}
          <div className="flex h-6 w-2.5 shrink-0 flex-col items-center justify-between rounded-[2px] border border-[#a9a49c] bg-gradient-to-b from-[#ece9e4] via-[#cac5bd] to-[#9f9a92] py-0.5 shadow-xs">
            <span className="h-1 w-1 rounded-full bg-[#77726a]" />
            <span className="h-1 w-1 rounded-full bg-[#77726a]" />
          </div>
        </div>

        {/* Garment hangers stage */}
        <div
          className="relative mx-auto -mt-[14px] max-w-4xl overflow-x-auto pb-6 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ perspective: "1200px" }}
        >
          {loading ? (
            <div className="flex min-h-[220px] items-start justify-center gap-4 px-8 sm:min-h-[250px] sm:gap-5">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center opacity-60"
                >
                  <div className="h-7 w-[1.5px] bg-[#9b968e]" />
                  <div className="h-3.5 w-2 rounded-sm bg-[#6b4b38]/60" />
                  <div className="mt-1 h-40 w-10 animate-pulse rounded-md bg-[#d8d3ca] sm:h-44 sm:w-12" />
                </div>
              ))}
            </div>
          ) : railItems.length === 0 ? (
            <div className="flex min-h-[210px] flex-col items-center justify-center px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#2c2520]">
                Your rail is currently clear.
              </p>
              <p className="mt-1 text-xs text-[#6f665e]">
                Add clothing items or clear active filters to hang pieces on the
                rail.
              </p>
            </div>
          ) : (
            <ul
              className="flex min-h-[235px] w-max min-w-full items-start justify-center px-10 sm:min-h-[270px] sm:px-14"
              role="list"
            >
              {railItems.map((item, idx) => {
                const isActive = activeIndex === idx;
                const hasActive = activeIndex !== null;

                // Part neighboring hangers gracefully away from the hovered garment
                let shiftX = 0;
                if (hasActive && !isActive && !reduced) {
                  const distance = idx - activeIndex;
                  const direction = distance < 0 ? -1 : 1;
                  const magnitude = Math.abs(distance) === 1 ? 54 : 42;
                  shiftX = direction * magnitude;
                }

                // Slight varied drape length by category for realistic boutique rail silhouette
                const garmentHeightClass =
                  item.category === "dresses" ||
                  item.category === "saree" ||
                  item.category === "lehenga" ||
                  item.category === "kurta" ||
                  item.category === "kurti" ||
                  item.category === "indo_western" ||
                  item.category === "bottoms" ||
                  item.category === "ethnic_bottoms"
                    ? "h-[188px] sm:h-[212px]"
                    : item.category === "footwear" ||
                        item.category === "accessories"
                      ? "h-[144px] sm:h-[162px]"
                      : "h-[168px] sm:h-[190px]";

                return (
                  <motion.li
                    key={item.id}
                    layout={!reduced}
                    animate={
                      reduced
                        ? undefined
                        : {
                            x: shiftX,
                            zIndex: isActive ? 30 : 10,
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 26,
                      mass: 0.7,
                    }}
                    className={cn(
                      "relative -mx-2.5 flex shrink-0 flex-col items-center sm:-mx-2",
                      isActive ? "z-30" : "z-10"
                    )}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <Link
                      href={`/wardrobe/${item.id}`}
                      onFocus={() => setActiveIndex(idx)}
                      onBlur={() => setActiveIndex(null)}
                      aria-label={`${item.name} — ${WARDROBE_CATEGORY_LABELS[item.category]}, ${item.color}, ${WARDROBE_STATUS_LABELS[item.status]}`}
                      className="group flex flex-col items-center focus-visible:outline-none"
                    >
                      {/* Brushed chrome hook wrapping over the metal rail */}
                      <svg
                        viewBox="0 0 16 28"
                        className="h-7 w-4 shrink-0 overflow-visible"
                        aria-hidden="true"
                      >
                        <path
                          d="M8 2 C11.5 2, 12 6, 8.8 7.5 C7.6 8.2, 8 10.5, 8 12.5 L8 27"
                          fill="none"
                          stroke="#8d8880"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>

                      {/* Walnut wood hanger neck & shoulders */}
                      <motion.div
                        animate={
                          reduced
                            ? undefined
                            : {
                                rotateY: isActive ? 0 : 58,
                                scaleX: isActive ? 1 : 0.72,
                              }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 230,
                          damping: 22,
                        }}
                        className="relative -mt-1 flex flex-col items-center"
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {/* Wood hanger block / shoulders */}
                        <div className="h-3.5 w-3 rounded-t-[2px] bg-gradient-to-b from-[#6d4834] to-[#41281b] shadow-xs" />
                        <div
                          className={cn(
                            "-mt-0.5 h-2 rounded-t-full bg-gradient-to-r from-[#4b2f20] via-[#754f3a] to-[#3f2619] transition-all duration-300",
                            isActive ? "w-24 sm:w-28" : "w-14 sm:w-16"
                          )}
                        />
                      </motion.div>

                      {/* Hanging garment photo — angled side profile at rest, swings face-forward on hover */}
                      <motion.div
                        animate={
                          reduced
                            ? {
                                scale: isActive ? 1.06 : 1,
                              }
                            : {
                                rotateY: isActive ? 0 : 56,
                                scale: isActive ? 1.12 : hasActive ? 0.92 : 0.96,
                                y: isActive ? 6 : 0,
                                opacity: isActive ? 1 : hasActive ? 0.78 : 0.96,
                              }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 220,
                          damping: 22,
                          mass: 0.75,
                        }}
                        style={{
                          transformStyle: "preserve-3d",
                          transformOrigin: "top center",
                        }}
                        className={cn(
                          "relative -mt-0.5 w-[108px] overflow-hidden rounded-lg border bg-[#fdfbf8] transition-shadow duration-300 sm:w-[126px]",
                          garmentHeightClass,
                          isActive
                            ? "border-[#231d19]/15 shadow-[0_24px_42px_-12px_rgba(24,18,14,0.34)] ring-2 ring-[#231d19]/10"
                            : "border-[#231d19]/8 shadow-[0_12px_22px_-10px_rgba(24,18,14,0.28)]"
                        )}
                      >
                        <Image
                          src={item.imageUrl}
                          alt={`${item.name} (${item.color})`}
                          fill
                          sizes="140px"
                          className="object-cover object-center"
                        />

                        {/* Subtle side-profile depth shading when turned on the rail */}
                        <div
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-0 bg-gradient-to-r from-black/18 via-transparent to-black/10 transition-opacity duration-300",
                            isActive ? "opacity-0" : "opacity-100"
                          )}
                        />

                        {/* Favorite indicator badge when turned face-forward */}
                        {item.isFavorite ? (
                          <span
                            className={cn(
                              "absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#9b2335] shadow-xs transition-opacity duration-200",
                              isActive ? "opacity-100" : "opacity-0"
                            )}
                          >
                            <Heart
                              className="h-3 w-3 fill-current"
                              aria-hidden="true"
                            />
                          </span>
                        ) : null}

                        {/* Status pill for non-available items when face-forward */}
                        {item.status !== "available" ? (
                          <span
                            className={cn(
                              "absolute bottom-2 left-2 rounded-full bg-[#1f1714]/80 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#faf7f2] backdrop-blur-xs transition-opacity duration-200",
                              isActive ? "opacity-100" : "opacity-0"
                            )}
                          >
                            {WARDROBE_STATUS_LABELS[item.status]}
                          </span>
                        ) : null}
                      </motion.div>

                      {/* Soft studio floor contact shadow beneath each hanger */}
                      <motion.div
                        aria-hidden="true"
                        animate={
                          reduced
                            ? undefined
                            : {
                                scaleX: isActive ? 1.15 : 0.55,
                                opacity: isActive ? 0.32 : 0.16,
                              }
                        }
                        transition={{ duration: 0.25 }}
                        className="mt-3 h-2 w-20 rounded-full bg-[#241c17] blur-md"
                      />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Centered studio footer caption & pill button (matches inspo layout) */}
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
                <p className="text-sm font-medium text-[#1f1714]">
                  {activeItem.name}
                </p>
                <p className="text-xs capitalize text-[#6e655d]">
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
                <p className="text-sm font-medium text-[#1f1714]">
                  Your closet, hung to explore.
                </p>
                <p className="text-xs text-[#6e655d]">
                  Hover to turn. Click any garment to open details.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4">
          {activeItem ? (
            <Link
              href={`/wardrobe/${activeItem.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1f1714]/20 bg-white/85 px-4 py-1.5 text-xs font-medium text-[#1f1714] shadow-xs backdrop-blur-xs transition-colors hover:border-[#1f1714]/40 hover:bg-white"
            >
              <span>Inspect piece</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/wardrobe/add"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1f1714]/20 bg-white/85 px-4 py-1.5 text-xs font-medium text-[#1f1714] shadow-xs backdrop-blur-xs transition-colors hover:border-[#1f1714]/40 hover:bg-white"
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
