"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

interface RollButtonProps {
  href: string;
  label: string;
  variant?: "tomato" | "outline-dark" | "outline-light";
  size?: "sm" | "md" | "lg";
  showArrow?: boolean;
  className?: string;
}

/**
 * Salterne-inspired pill CTA with vertical text-roll / slot-swap hover effect.
 * Important buttons use the vibrant Tomato Red highlight (--tomato).
 */
export function RollButton({
  href,
  label,
  variant = "tomato",
  size = "md",
  showArrow = true,
  className,
}: RollButtonProps) {
  const variantClasses = {
    tomato:
      "border border-[var(--tomato)] bg-[var(--tomato)] text-[var(--tomato-foreground)] shadow-[0_8px_24px_-8px_rgba(223,67,41,0.55)] hover:bg-[var(--tomato-hover)] hover:border-[var(--tomato-hover)]",
    "outline-dark":
      "border border-[#1e2a21]/30 bg-transparent text-[#1e2a21] hover:border-[#1e2a21] hover:bg-[#1e2a21]/6",
    "outline-light":
      "border border-[#f6f4ec]/35 bg-transparent text-[#f6f4ec] hover:border-[#f6f4ec] hover:bg-[#f6f4ec]/10",
  }[variant];

  const sizeClasses = {
    sm: "h-9 px-4 text-[11px]",
    md: "h-11 px-6 text-xs",
    lg: "h-12 px-7 text-xs",
  }[size];

  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 rounded-full font-mono font-medium uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tomato)] focus-visible:ring-offset-2",
        variantClasses,
        sizeClasses,
        className
      )}
    >
      <span className="relative inline-flex h-[1.25em] overflow-hidden leading-[1.25em]">
        <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-full inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:hidden"
        >
          {label}
        </span>
      </span>
      {showArrow ? (
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      ) : null}
    </Link>
  );
}
