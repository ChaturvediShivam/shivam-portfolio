"use client";

import CountUp from "@/components/ui/CountUp";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { HERO_CONTENT } from "@/constants";
import { EASE_CALM } from "@/lib/motion";
import { LayoutDashboard, MessageSquare, Download, Handshake } from "lucide-react";
import { LinkedinIcon } from "@/components/ui/LinkedinIcon";

const ctaIconMap: Record<string, React.ElementType<{ size?: number | string; className?: string }>> = {
  LayoutDashboard,
  MessageSquare,
  Download,
  Handshake,
  Linkedin: LinkedinIcon,
};


/** Only these two count up (4+ is a plain fact, not a tally). */
const COUNTED = new Set(["40+", "100+"]);

export default function Hero() {
  const reduce = useReducedMotion();

  // Calm, Apple-grade easing — shared with every other section via lib/motion.
  // Transforms drop out under reduced-motion.
  const ease = EASE_CALM;

  const fadeUp: Variants = reduce
    ? { hidden: { opacity: 0.01 }, show: { opacity: 1, transition: { duration: 0.3 } } }
    : {
        hidden: { opacity: 0.01, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.36, ease } },
      };

  const imageIn: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4 } } }
    : {
        hidden: { opacity: 0, y: 12, scale: 0.99 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease } },
      };

  const stagger: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06, delayChildren: 0.02 } },
  };

  const metricIn: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }
    : {
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.32, ease } },
      };

  // This section deliberately carries no `id`. It once had `id="about"`, which
  // made the About nav link resolve to the top of the page and left the real
  // About section unreachable by anchor. The id now lives on that section.
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-paper">

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-28 md:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Copy + CTAs */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left lg:pt-8"
          >
            {/* Kicker — a rule-plus-label editorial mark, not a SaaS pill. */}
            <motion.div variants={fadeUp} className="flex items-center justify-center lg:justify-start gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-gold-line" />
              <span className="text-muted text-xs uppercase tracking-[0.16em]">
                {HERO_CONTENT.badge}
              </span>
            </motion.div>

            {/* Headline — two editorial lines (md+). "Research analyst" carries the
                accent: the accent marks the core identity, and building AI tools
                is what that analyst does. */}
            <h1
              className="hero-rise font-display mt-10 text-[1.875rem] sm:text-[2.25rem] md:text-[2.75rem] lg:text-[3.25rem] font-medium tracking-[-0.02em] leading-[1.15] text-ink max-w-[42rem] lg:max-w-none text-balance"
            >
              <span className="text-gold">Research analyst</span> who builds{" "}
              <br className="hidden md:block" />
              AI tools for research work.
            </h1>

            {/* Subheadline — reduced weight to sharpen headline dominance. */}
            <motion.p
              variants={fadeUp}
              className="mt-6 text-sm md:text-base text-muted max-w-xl leading-relaxed text-pretty"
            >
              {HERO_CONTENT.subheadline}
            </motion.p>

            {/* Credibility line — the years of actual experience, stated before
                any AI claim so the foundation reads first. */}
            <motion.p
              variants={fadeUp}
              className="mt-4 text-sm md:text-base font-medium text-ink "
            >
              {HERO_CONTENT.credibility}
            </motion.p>

            {/* Primary CTAs — one filled, one outlined; identical height, uniform spacing. */}
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              {HERO_CONTENT.ctas.filter((cta) => !cta.external).map((cta, idx) => {
                const Icon = ctaIconMap[cta.icon];
                const baseClass =
                  "group inline-flex items-center justify-center px-6 h-12 text-sm font-semibold whitespace-nowrap rounded-sm transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-line/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper ";
                const primaryClass =
                  "bg-ink hover:bg-ink/90 text-paper  hover: hover:-translate-y-0.5";
                const outlineClass =
                  "border border-hair  text-muted  hover:border-gold-line hover:text-gold hover:bg-paper  hover:-translate-y-0.5";

                return (
                  <Button
                    key={idx}
                    href={cta.href}
                    variant={cta.primary ? "primary" : "outline"}
                    size="lg"
                    external={cta.external}
                    download={cta.download}
                    className={`${baseClass} ${cta.primary ? primaryClass : outlineClass}`}
                  >
                    {Icon && <Icon size={16} className="mr-2 transition-transform duration-200 group-hover:translate-x-0.5" />}
                    {cta.text}
                  </Button>
                );
              })}
            </motion.div>

            {/* Tertiary link — social profile, deliberately lower-weight than the two conversion CTAs above. */}
            {HERO_CONTENT.ctas.filter((cta) => cta.external).map((cta, idx) => {
              const Icon = ctaIconMap[cta.icon];
              return (
                <motion.a
                  key={idx}
                  variants={fadeUp}
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-gold transition-colors duration-200"
                >
                  {Icon && <Icon size={15} />}
                  {cta.text}
                </motion.a>
              );
            })}
          </motion.div>

          {/* Right: Professional portrait — the visual anchor of the page.
              No frame, no border on the photo itself — an editorial crop, presented
              directly, the way a real photograph is treated rather than a UI thumbnail.
              A companion panel sits behind it (never touching it) so the portrait reads
              as seated within the composition rather than a box placed beside the text. */}
          <motion.div
            variants={imageIn}
            initial="hidden"
            animate="show"
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-md lg:max-w-none aspect-[4/5]">
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 w-full h-full rounded-sm border border-gold-line/50 -z-10"
              />
              <div className="relative w-full h-full overflow-hidden">
                <Image
                  // Derived from /public/profile.jpg — the original stays in
                  // place, untouched. The derivative is cropped to the 4:5 this
                  // container expects (so nothing is re-cropped at render), and
                  // the office glazing behind is optically softened rather than
                  // masked out: a blurred, desaturated copy of the same frame,
                  // revealed only away from the subject. No cutout, no matte.
                  src="/assets/profile-hero.jpg"
                  alt="Shivam Chaturvedi — Research &amp; AI Analyst"
                  fill
                  sizes="(min-width: 1024px) 487px, (min-width: 640px) 448px, 90vw"
                  priority
                  className="object-cover grayscale-[8%] contrast-[1.03] saturate-[0.96]"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Metrics strip — editorial statistics, numbers dominate */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mt-16 md:mt-24"
        >
          <div className="max-w-4xl mx-auto border-t border-b border-hair py-8">
            <div className="grid grid-cols-3">
              {HERO_CONTENT.metrics.map((metric, idx) => (
                <motion.div
                  key={idx}
                  variants={metricIn}
                  className="text-center px-2 sm:px-4 md:border-l border-hair md:first:border-l-0"
                >
                  <p className="font-display text-2xl md:text-[2.5rem] font-medium text-ink tracking-tight tabular-nums leading-none">
                    {COUNTED.has(metric.value) ? <CountUp value={metric.value} /> : metric.value}
                  </p>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.16em] text-muted font-medium">
                    {metric.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
