"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/utils/cn";

export interface ChapterMeta {
  id: string;
  num: string;
  label: string;
  dark: boolean;
}

interface ChapterRailProps {
  chapters: readonly ChapterMeta[];
  activeIndex: number;
  progress: MotionValue<number>;
  isDarkTheme: boolean;
}

function RailDash({
  index,
  total,
  progress,
  active,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const scaleX = useTransform(progress, [start, end], [0, 1]);

  return (
    <span className="relative block h-[2px] w-8 overflow-hidden rounded-full bg-current/20">
      <motion.span
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className={cn(
          "absolute inset-0 block rounded-full",
          active ? "bg-[var(--tomato)]" : "bg-current/60"
        )}
      />
    </span>
  );
}

/**
 * Salterne's fixed right-edge chapter progress rail.
 * Active numeral highlights in Tomato Red; dash fills smoothly with scroll.
 */
export function ChapterRail({
  chapters,
  activeIndex,
  progress,
  isDarkTheme,
}: ChapterRailProps) {
  function scrollToChapter(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <nav
      aria-label="Story chapters"
      className={cn(
        "fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 transition-colors duration-300 xl:flex",
        isDarkTheme ? "text-[#f6f4ec]" : "text-[#1e2a21]"
      )}
    >
      {chapters.map((ch, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollToChapter(ch.id)}
            aria-current={active ? "step" : undefined}
            className={cn(
              "group flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-opacity duration-200 cursor-pointer",
              active ? "opacity-100" : "opacity-40 hover:opacity-80"
            )}
          >
            <span
              className={cn(
                "font-semibold tabular-nums transition-colors",
                active ? "text-[var(--tomato)]" : "text-current"
              )}
            >
              {ch.num}
            </span>
            <span className="hidden 2xl:inline">{ch.label}</span>
            <RailDash
              index={idx}
              total={chapters.length}
              progress={progress}
              active={active}
            />
          </button>
        );
      })}
    </nav>
  );
}
