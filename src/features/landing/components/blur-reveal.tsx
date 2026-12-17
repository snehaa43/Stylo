"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface BlurRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Salterne's signature blur-to-sharp editorial entrance reveal.
 * Honors prefers-reduced-motion cleanly.
 */
export function BlurReveal({
  children,
  delay = 0,
  className,
}: BlurRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(10px)", y: 12 }}
      whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface LineByLineBlurProps {
  lines: readonly string[];
  baseDelay?: number;
  className?: string;
}

/**
 * Staggered line-by-line blur-dissolve body copy (Salterne 3-line spec block).
 */
export function LineByLineBlur({
  lines,
  baseDelay = 0.22,
  className,
}: LineByLineBlurProps) {
  const reduced = useReducedMotion();

  return (
    <div className={className}>
      {lines.map((line, idx) =>
        reduced ? (
          <p key={idx}>{line}</p>
        ) : (
          <motion.p
            key={idx}
            initial={{ opacity: 0, filter: "blur(9px)", y: 8 }}
            whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.6,
              delay: baseDelay + idx * 0.11,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.p>
        )
      )}
    </div>
  );
}
