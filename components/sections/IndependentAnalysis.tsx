"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import { headingReveal, itemReveal, gridDelay } from "@/lib/motion";
import { INDEPENDENT_ANALYSIS, INDEPENDENT_ANALYSIS_INTRO } from "@/constants/independent-analysis";
import { SeverityChip } from "@/components/work/PieceView";

export default function IndependentAnalysis() {
  const reduce = useReducedMotion();

  return (
    <section id="independent-analysis" className="bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div {...headingReveal(reduce)} className="mb-14 max-w-2xl space-y-4 md:mb-20">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-gold">Evidence</span>
          <h2 data-split-lines className="font-display text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-ink md:text-5xl">
            Independent analysis
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-muted md:text-lg">{INDEPENDENT_ANALYSIS_INTRO}</p>
        </motion.div>

        <ol className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {INDEPENDENT_ANALYSIS.map((p, i) => (
            <motion.li
              key={p.slug}
              {...itemReveal(reduce, gridDelay(i, 2))}
              className="group relative flex flex-col rounded-sm border border-hair bg-surface p-6 md:p-7"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">{p.eyebrow}</p>
              <h3 className="mt-3 font-display text-xl font-medium leading-snug text-ink md:text-2xl">
                <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 relative">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.standfirst}</p>
              {p.findings && (
                <p className="mt-4 flex flex-wrap items-center gap-2">
                  {p.findings.map((f) => (
                    <SeverityChip key={f.n} level={f.severity} />
                  ))}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-sm">
                <span className="text-muted">{p.date}</span>
                <span className="flex items-center gap-4">
                  {p.pdf && (
                    <a href={p.pdf} download className="relative z-10 inline-flex items-center gap-1.5 text-gold hover:text-ink">
                      <Download size={14} aria-hidden /> PDF
                    </a>
                  )}
                  <span className="inline-flex items-center gap-1 font-medium text-ink transition-transform duration-200 group-hover:translate-x-0.5">
                    Read <ArrowUpRight size={14} aria-hidden />
                  </span>
                </span>
              </div>
              <p className="mt-3 border-t border-hair pt-3 text-xs text-muted">{p.affiliation}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
