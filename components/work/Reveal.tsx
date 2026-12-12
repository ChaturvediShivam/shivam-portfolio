"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_CALM, VIEWPORT_REVEAL } from "@/lib/motion";

/**
 * Small scroll-reveal wrappers for the /work pages. Transform and opacity
 * only, under 400ms.
 *
 * The motion element is always rendered (never swapped for a plain one when
 * reduced motion is detected): the server cannot know the preference, so
 * swapping at hydration would leave the SSR'd hidden state stuck. Reduced
 * motion gets a plain 0.3s fade with no movement, the same as lib/motion.ts.
 * The print stylesheet forces [data-reveal] visible so PDFs never capture a
 * half-revealed page.
 */

function useReveal(delay: number) {
  const reduce = useReducedMotion();
  const d = Math.min(delay, 0.3);
  return reduce
    ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: VIEWPORT_REVEAL, transition: { duration: 0.3, delay: d } }
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: VIEWPORT_REVEAL,
        transition: { duration: 0.32, ease: EASE_CALM, delay: d },
      };
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div data-reveal className={className} {...useReveal(delay)}>
      {children}
    </motion.div>
  );
}

export function RevealRow({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.tr data-reveal className={className} {...useReveal(delay)}>
      {children}
    </motion.tr>
  );
}

/** Bar that grows from its left edge (fades only under reduced motion). */
export function Grow({ className, style, delay = 0, label }: { className?: string; style?: CSSProperties; delay?: number; label: string }) {
  const reduce = useReducedMotion();
  const t = { duration: reduce ? 0.3 : 0.36, ease: EASE_CALM, delay };
  return (
    <motion.div
      data-reveal
      role="img"
      aria-label={label}
      className={className}
      style={{ ...style, transformOrigin: "left" }}
      initial={reduce ? { opacity: 0 } : { scaleX: 0 }}
      whileInView={reduce ? { opacity: 1 } : { scaleX: 1 }}
      viewport={VIEWPORT_REVEAL}
      transition={t}
    />
  );
}

/** The "→" between two disagreeing codes, drawn as the finding scrolls in. */
export function DrawArrow({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const draw = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: VIEWPORT_REVEAL, transition: { duration: 0.3, delay } }
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: VIEWPORT_REVEAL,
          transition: { duration: 0.36, ease: EASE_CALM, delay },
        };
  return (
    <svg aria-hidden viewBox="0 0 40 16" className={className} width="40" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M2 8 H36" {...draw(0.1)} />
      <motion.path d="M30 3 L37 8 L30 13" {...draw(0.28)} />
    </svg>
  );
}
