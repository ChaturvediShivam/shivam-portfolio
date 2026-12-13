"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { PORTFOLIO_CASE_STUDIES, PROJECTS, RESEARCH_OS } from "@/constants";
import { headingReveal } from "@/lib/motion";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/**
 * The story as a connected flow: Research / Intelligence -> Business Problem ->
 * AI / Automation -> AI Application -> Product / System.
 *
 * Scroll drives one progress value (0..1). The connector draws itself with
 * `pathLength`, a small gold dot travels along it, and each node lights up as
 * the line reaches it. Everything animated is transform / opacity / pathLength.
 *
 * Layout is switched in CSS only (horizontal at md+, vertical below) so there is
 * no JS-dependent layout and therefore no layout shift. Under reduced motion the
 * diagram renders fully drawn with the dot parked at the end.
 *
 * Tooltips reuse text that already lives in constants/index.ts; nothing here is
 * new copy beyond the five stage labels. Stage 5 intentionally has no tooltip.
 */

const synth = RESEARCH_OS[4]; // "Synthesize"
const STAGES: { label: string; tip?: { title: string; body: string } }[] = [
  {
    label: "Research / Intelligence",
    tip: { title: PORTFOLIO_CASE_STUDIES[0].title, body: PORTFOLIO_CASE_STUDIES[0].scope },
  },
  {
    label: "Business Problem",
    tip: { title: PORTFOLIO_CASE_STUDIES[1].title, body: PORTFOLIO_CASE_STUDIES[1].objective },
  },
  {
    label: "AI / Automation",
    tip: { title: synth.title, body: synth.ai },
  },
  {
    label: "AI Application",
    tip: { title: PROJECTS[0].name, body: PROJECTS[0].tagline },
  },
  // No existing copy in constants/index.ts describes a product/system that fits this stage
  // (Validate Before You Build has only its URLs there), so it carries no tooltip.
  { label: "Product / System" },
];

function Node({
  index,
  progress,
  open,
  onToggle,
}: {
  index: number;
  progress: MotionValue<number>;
  open: boolean;
  onToggle: () => void;
}) {
  const [hot, setHot] = useState(false); // hover or keyboard focus; the tooltip is a sibling-state, not a CSS-only group-hover
  const stage = STAGES[index];
  const at = index / (STAGES.length - 1);
  const opacity = useTransform(progress, [Math.max(0, at - 0.14), at + 0.001], [0.35, 1]);
  const id = `flow-tip-${index}`;
  // One markup, two layouts: a row on mobile (line runs down the left), a column at md+.
  const row = "flex items-start gap-5 text-left md:flex-col md:items-center md:gap-0 md:text-center";

  const inner = (
    <>
      {/* Only the marker dims until the line reaches it: label text stays at full
          contrast (a dimmed label fails WCAG AA). */}
      <motion.span
        style={{ opacity }}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-line bg-paper font-display text-base text-ink"
      >
        {index + 1}
      </motion.span>
      <span className="block pt-1.5 font-display text-xl leading-snug text-ink md:mt-4 md:max-w-[10rem] md:pt-0 md:text-lg">
        {stage.label}
      </span>
    </>
  );

  return (
    <li
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      className="relative flex md:justify-center"
    >
      {stage.tip ? (
        <button
          type="button"
          aria-describedby={id}
          aria-expanded={open}
          onClick={onToggle}
          onKeyDown={(e) => e.key === "Escape" && open && onToggle()}
          className={`${row} rounded-sm`}
        >
          {inner}
        </button>
      ) : (
        <div className={row}>{inner}</div>
      )}

      {stage.tip && (
        <span
          id={id}
          role="tooltip"
          className={`pointer-events-none absolute left-[3.75rem] top-full z-20 -mt-2 w-64 max-w-[calc(100vw-6rem)] rounded-sm border border-hair bg-surface p-4 text-left text-sm leading-relaxed text-muted transition-opacity duration-200 ease-calm md:left-1/2 md:mt-3 md:-translate-x-1/2 ${
            hot || open ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="block font-display text-base text-ink">{stage.tip.title}</span>
          <span className="mt-1 block">{stage.tip.body}</span>
        </span>
      )}
    </li>
  );
}

/** Track + drawn line + travelling dot for one orientation. */
function Connector({
  progress,
  orientation,
}: {
  progress: MotionValue<number>;
  orientation: "h" | "v";
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setSize(orientation === "h" ? el.clientWidth : el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [orientation]);

  const travel = useTransform(progress, (v) => v * size);
  const h = orientation === "h";

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className={
        h
          ? "absolute left-[10%] top-5 hidden h-px w-[80%] md:block"
          : "absolute bottom-5 left-5 top-5 w-px md:hidden"
      }
    >
      {/* viewBox is in real pixels (measured), so pathLength dashes render
          solid; a stretched viewBox + non-scaling-stroke would break them. */}
      <svg
        className="absolute inset-0 h-full w-full overflow-visible"
        viewBox={h ? `0 0 ${Math.max(size, 1)} 1` : `0 0 1 ${Math.max(size, 1)}`}
      >
        <line
          x1={h ? 0 : 0.5}
          y1={h ? 0.5 : 0}
          x2={h ? size : 0.5}
          y2={h ? 0.5 : size}
          stroke="rgb(var(--hair))"
          strokeWidth="1"
        />
        <motion.line
          x1={h ? 0 : 0.5}
          y1={h ? 0.5 : 0}
          x2={h ? size : 0.5}
          y2={h ? 0.5 : size}
          stroke="rgb(var(--gold-line))"
          strokeWidth="1"
          style={{ pathLength: progress }}
        />
      </svg>
      <motion.span
        className="absolute left-0 top-0 -ml-[3px] -mt-[3px] block h-[7px] w-[7px] rounded-full bg-gold-line will-change-transform"
        style={h ? { x: travel } : { y: travel }}
      />
    </div>
  );
}

export default function FlowDiagram() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  // One scroll system: ScrollTrigger (Lenis-synced) supplies the progress.
  const scrollYProgress = useScrollProgress(sectionRef, "top 80%", "bottom 60%", { fallback: 1 });
  const done = useMotionValue(1);
  const progress = reduce ? done : scrollYProgress;

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="border-t border-hair bg-paper py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">
        <motion.div {...headingReveal(reduce)} className="mb-14 flex items-center gap-4 md:mb-20">
          <span aria-hidden="true" className="h-px w-10 bg-gold-line" />
          <h2
            id="story-heading"
            className="text-xs font-medium uppercase tracking-[0.16em] text-gold"
          >
            From research to product
          </h2>
        </motion.div>

        <ol className="relative mx-auto grid max-w-5xl grid-cols-1 gap-12 md:grid-cols-5 md:gap-0">
          <Connector progress={progress} orientation="h" />
          <Connector progress={progress} orientation="v" />
          {STAGES.map((_, i) => (
            <Node
              key={i}
              index={i}
              progress={progress}
              open={openIdx === i}
              onToggle={() => setOpenIdx(openIdx === i ? null : i)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
