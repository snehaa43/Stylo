import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Lightweight zero-JS CSS entrance animation honoring prefers-reduced-motion.
 * Avoids pulling framer-motion into every dashboard page bundle.
 */
export function FadeIn({ children, className, delay = 0 }: FadeInProps) {
  return (
    <div
      className={cn("stylo-fade-in", className)}
      style={delay > 0 ? { animationDelay: `${Math.round(delay * 1000)}ms` } : undefined}
    >
      {children}
    </div>
  );
}
