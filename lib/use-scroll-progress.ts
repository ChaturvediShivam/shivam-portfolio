"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";
import { whenMotion } from "@/lib/motion-engine";

/**
 * A 0..1 progress value for `ref` driven by ScrollTrigger, so every
 * scroll-linked effect shares one scroll system (the same Lenis-synced ticker).
 * Framer renders from the returned motion value; it just no longer owns the
 * scroll listener. Sits at `initial` until the engine is up; if motion turns
 * out to be off (reduced motion, or the engine failed to load) it settles at
 * `fallback`, e.g. 1 for a diagram that should then simply be fully drawn.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  start: string,
  end: string,
  { initial = 0, fallback = initial }: { initial?: number; fallback?: number } = {},
): MotionValue<number> {
  const mv = useMotionValue(initial);
  const range = useRef({ start, end });
  useEffect(() => {
    let dead = false;
    let kill: (() => void) | undefined;
    whenMotion().then((e) => {
      const el = ref.current;
      if (!e) {
        if (!dead) mv.set(fallback);
        return;
      }
      if (dead || !el) return;
      const st = e.ScrollTrigger.create({
        trigger: el,
        start: range.current.start,
        end: range.current.end,
        onUpdate: (s) => mv.set(s.progress),
        onRefresh: (s) => mv.set(s.progress),
      });
      mv.set(st.progress);
      kill = () => st.kill();
    });
    return () => {
      dead = true;
      kill?.();
    };
  }, [ref, mv, fallback]);
  return mv;
}
