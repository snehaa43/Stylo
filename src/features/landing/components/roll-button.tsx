"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

interface RollButtonProps {
  href: string;
  label: string;
  variant?: "primary" | "outline-dark" | "outline-light";
  size?: "sm" | "md" | "lg";
  showArrow?: boolean;
  className?: string;
}

/**
 * Editorial pill CTA with Salterne's vertical text-roll hover micro-interaction.
 * Important buttons highlight in Deep Burgundy Wine (--cta).
 */
export function RollButton({
  href,
  label,
  variant = "primary",
  size = "md",
  showArrow = true,
  className,
}: RollButtonProps) {
  const variantClasses = {
    primary:
      "border border-[var(--cta)] bg-[var(--cta)] text-[var(--cta-foreground)] shadow-[0_10px_26px_-8px_rgba(155,35,53,0.6)] hover:bg-[var(--cta-hover)] hover:border-[var(--cta-hover)]",
    "outline-dark":
      "border border-[#1f1714]/25 bg-transparent text-[#1f1714] hover:border-[#1f1714] hover:bg-[#1f1714]/5",
    "outline-light":
      "border border-[#faf7f2]/30 bg-transparent text-[#faf7f2] hover:border-[#faf7f2] hover:bg-[#faf7f2]/10",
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
        "group relative inline-flex items-center justify-center gap-2 rounded-full font-mono font-medium uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta)] focus-visible:ring-offset-2",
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
