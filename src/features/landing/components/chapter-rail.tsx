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
  isDarkTheme,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: boolean;
  isDarkTheme: boolean;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const scaleX = useTransform(progress, [start, end], [0, 1]);

  return (
    <span className="relative block h-[2px] w-7 overflow-hidden rounded-full bg-current/20">
      <motion.span
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className={cn(
          "absolute inset-0 block rounded-full",
          active
            ? isDarkTheme
              ? "bg-[#c8a26a]"
              : "bg-[var(--cta)]"
            : "bg-current/55"
        )}
      />
    </span>
  );
}

export function ChapterRail({
  chapters,
  activeIndex,
  progress,
  isDarkTheme,
}: ChapterRailProps) {
  function scrollToChapter(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <nav
      aria-label="Story chapters"
      className={cn(
        "fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 transition-colors duration-300 2xl:flex",
        isDarkTheme ? "text-[#faf7f2]" : "text-[#1f1714]"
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
              "group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-opacity duration-200 cursor-pointer",
              active ? "opacity-100" : "opacity-35 hover:opacity-75"
            )}
          >
            <span
              className={cn(
                "font-semibold tabular-nums",
                active
                  ? isDarkTheme
                    ? "text-[#c8a26a]"
                    : "text-[var(--cta)]"
                  : "text-current"
              )}
            >
              {ch.num}
            </span>
            <RailDash
              index={idx}
              total={chapters.length}
              progress={progress}
              active={active}
              isDarkTheme={isDarkTheme}
            />
          </button>
        );
      })}
    </nav>
  );
}
