"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { PORTFOLIO_CASE_STUDIES } from "@/constants";
import { headingReveal, EASE_CALM } from "@/lib/motion";
import { scrollToY } from "@/lib/motion-engine";
import { useScrollProgress } from "@/lib/use-scroll-progress";
import { ChevronDown } from "lucide-react";

const summaryFields = [
  { key: "objective", label: "Objective" },
  { key: "scope", label: "Scope" },
] as const;

// Evidence before Methodology — conclusion, then proof, then process.
const narrativeFields = [
  { key: "validation", label: "Evidence" },
  { key: "methodology", label: "Methodology" },
] as const;

const PINNED_QUERY =
  "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

/**
 * Case studies. On large, tall screens without a reduced-motion preference the
 * section pins for a short distance (240vh total) and the cards travel sideways
 * with scroll; a progress line and "n / 4" keep it from feeling like
 * scroll-jacking. Everywhere else it is a plain vertical stack. Scrolling past
 * is never blocked: the pin is just a taller section, and the page continues
 * when it ends. Tab / arrow keys move to a card and scroll to match.
 */
export default function CaseStudies() {
  const reduce = useReducedMotion();
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());
  const [current, setCurrent] = useState(0);
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dist = useRef(0);
  const count = PORTFOLIO_CASE_STUDIES.length;

  // One scroll system: ScrollTrigger (Lenis-synced) supplies the progress.
  const scrollYProgress = useScrollProgress(outerRef, "top top", "bottom bottom");
  const x = useTransform(scrollYProgress, (v) => -v * dist.current);

  useEffect(() => {
    const measure = () => {
      const t = trackRef.current;
      dist.current = t ? Math.max(0, t.scrollWidth - window.innerWidth) : 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(count - 1, Math.max(0, Math.round(v * (count - 1))));
    setCurrent((prev) => (prev === i ? prev : i));
  });

  /** Scroll the page so card `i` is in view (pinned mode only). */
  const goTo = (i: number) => {
    const outer = outerRef.current;
    if (!outer || !window.matchMedia(PINNED_QUERY).matches) return;
    const top = outer.getBoundingClientRect().top + window.scrollY;
    const range = outer.offsetHeight - window.innerHeight;
    scrollToY(top + (i / (count - 1)) * range);
  };

  const focusCard = (i: number) => {
    const j = Math.min(count - 1, Math.max(0, i));
    goTo(j);
    trackRef.current
      ?.querySelectorAll<HTMLElement>("[data-card-toggle]")
      [j]?.focus({ preventScroll: true });
  };

  const toggleDetails = (idx: number) =>
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });

  return (
    <section
      id="portfolio"
      aria-labelledby="case-studies-heading"
      className="border-t border-hair bg-paper"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const active = document.activeElement as HTMLElement | null;
        if (!active?.hasAttribute("data-card-toggle")) return;
        e.preventDefault();
        // Index from the focused card itself, not scroll state (which lags a frame).
        const at = Array.from(trackRef.current?.querySelectorAll("[data-card-toggle]") ?? []).indexOf(active);
        focusCard(at + (e.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div ref={outerRef} className="hs-outer">
        <div className="hs-sticky">
          <div className="mx-auto w-full max-w-7xl px-6">
            <motion.div {...headingReveal(reduce)} className="hs-head max-w-2xl space-y-4 py-16 md:py-20">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="h-px w-10 bg-gold-line" />
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-gold">
                    Strategic Impact
                  </span>
                </div>
                <h2
                  id="case-studies-heading"
                  className="font-display text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-ink md:text-5xl"
                >
                  Case Study Highlights
                </h2>
              </div>
              <p className="text-base leading-relaxed text-muted md:text-lg">
                Turning careful analysis into practical business outcomes through structured research.
              </p>
            </motion.div>
          </div>

          <div ref={trackRef} className="hs-track-wrap">
            <motion.div
              className="hs-track"
              style={{ x }}
              role="group"
              aria-roledescription="carousel"
              aria-label="Case studies"
            >
              {PORTFOLIO_CASE_STUDIES.map((study, idx) => {
                const isOpen = openIndices.has(idx);
                const detailsId = `case-study-details-${idx}`;
                return (
                  <article
                    key={idx}
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} of ${count}`}
                    className="hs-card flex shrink-0 flex-col border border-hair bg-surface p-7 md:p-9"
                  >
                    <div aria-hidden="true" className="mb-6 h-px w-10 bg-gold-line" />
                    <h3 className="font-display text-2xl font-medium leading-snug tracking-[-0.01em] text-ink">
                      {study.title}
                    </h3>

                    {/* Outcome leads: the one thing a senior reader must register. */}
                    <div className="mt-6 border-l-2 border-gold-line pl-5">
                      <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-gold">Outcome</h4>
                      <p className="mt-2 text-base font-medium leading-[1.7] text-ink">{study.outcome}</p>
                    </div>

                    <div className="mt-6 mb-8 space-y-5">
                      {narrativeFields.map(({ key, label }) => (
                        <div key={key}>
                          <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-muted">{label}</h4>
                          <p className="mt-1 max-w-prose text-sm leading-relaxed text-ink/85">
                            {study[key as keyof typeof study] as string}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto border-t border-hair pt-4">
                      <button
                        type="button"
                        data-card-toggle
                        onClick={() => toggleDetails(idx)}
                        onFocus={() => goTo(idx)}
                        aria-expanded={isOpen}
                        aria-controls={detailsId}
                        className="mt-4 flex w-full items-center justify-between rounded-sm py-2 text-left"
                      >
                        <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                          Supporting details
                        </span>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className={`text-gold transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={detailsId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: EASE_CALM }}
                            className="overflow-hidden"
                          >
                            <div className="space-y-5 pt-3">
                              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {summaryFields.map(({ key, label }) => (
                                  <div key={key} className="min-w-0">
                                    <h5 className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-muted">
                                      {label}
                                    </h5>
                                    <p className="text-sm leading-relaxed text-ink/85">
                                      {study[key as keyof typeof study] as string}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              <div>
                                <h5 className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-muted">
                                  Challenge
                                </h5>
                                <p className="text-sm leading-relaxed text-ink/85">{study.challenge}</p>
                              </div>
                              <p className="border-t border-hair pt-5 font-display text-base italic leading-relaxed text-muted">
                                {study.learning}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </div>

          {/* Progress — pinned mode only. Decorative: the carousel semantics above carry the meaning. */}
          <div className="hs-progress mx-auto w-full max-w-7xl items-center gap-5 px-6" aria-hidden="true">
            <span className="w-12 text-sm tabular-nums text-muted">
              {current + 1} / {count}
            </span>
            <span className="relative h-px flex-1 bg-hair">
              <motion.span
                className="absolute inset-0 origin-left bg-gold-line"
                style={{ scaleX: scrollYProgress }}
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
