"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { PORTFOLIO_CASE_STUDIES } from "@/constants";
import { itemReveal, gridDelay } from "@/lib/motion";
import { Card } from "@/components/ui/Card";
import {
  AlertTriangle,
  ClipboardList,
  ShieldCheck,
  TrendingUp,
  Lightbulb,
  BarChart3,
  ChevronDown,
} from "lucide-react";

const summaryFields = [
  { key: "objective", label: "Objective" },
  { key: "scope", label: "Scope" },
] as const;

// Evidence before Methodology — a pyramid-principle order (conclusion, then proof, then
// process detail) rather than the chronological problem-first order used previously.
// An executive reader wants the answer, then what backs it up, before the how.
const narrativeFields = [
  { key: "validation", label: "Evidence", icon: ShieldCheck },
  { key: "methodology", label: "Methodology", icon: ClipboardList },
] as const;

export default function CaseStudies() {
  const reduce = useReducedMotion();
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());

  const toggleDetails = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <section id="portfolio" className="py-24 md:py-32 bg-surface ">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-16 md:mb-24 space-y-4">
          <span className="text-xs uppercase tracking-[0.16em] text-gold font-semibold">
            Strategic Impact
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-medium tracking-[-0.02em] leading-[1.1] text-ink ">
            Case Study Highlights
          </h2>
          <p className="text-base md:text-lg text-muted leading-relaxed">
            Turning careful analysis into practical business outcomes through structured research.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {PORTFOLIO_CASE_STUDIES.map((study, idx) => {
            const isOpen = openIndices.has(idx);
            const detailsId = `case-study-details-${idx}`;

            return (
              <motion.div
                key={idx}
                {...itemReveal(reduce, gridDelay(idx, 2, { base: 0.15, rowStep: 0.22, colStep: 0.1 }))}
              >
                <Card className="h-full flex flex-col bg-ink border border-white/10 rounded-xl overflow-hidden pt-0">
                  <div className="h-1 w-full bg-gold-line mb-9" />

                  <div className="px-8 pb-9 flex-1 flex flex-col">
                    <div className="mb-8">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-surface text-gold flex items-center justify-center mt-0.5">
                          <BarChart3 size={22} />
                        </div>
                        <h3 className="font-display text-xl font-medium tracking-[-0.01em] leading-snug text-white">
                          {study.title}
                        </h3>
                      </div>
                    </div>

                    {/* Tier 1 — Outcome & Business Impact. Leads the card: this is the one thing
                        a senior reader needs to register in five seconds. The existing copy is
                        already written as a business-impact statement (result + who it serves —
                        e.g. "de-risked compliance decisions," "accelerated GTM decisions"), so one
                        unified statement carries both without inventing a second, paraphrased field
                        or fragmenting one sentence into two arbitrarily-divided halves. */}
                    <div className="rounded-lg bg-gold-line/15 border border-gold-line/30 p-5 mb-8">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-2">
                        <TrendingUp size={14} />
                        Outcome
                      </h4>
                      <p className="text-white leading-[1.7] font-medium text-base">
                        {study.outcome}
                      </p>
                    </div>

                    {/* Tiers 3–4 — Evidence, then Methodology: what backs the outcome up, before
                        how it was produced. Pyramid-principle order, not chronological narrative. */}
                    <div className="space-y-5 mb-2">
                      {narrativeFields.map(({ key, label, icon: Icon }) => (
                        <div key={key} className="flex gap-3">
                          <div className="flex-shrink-0 w-7 h-7 rounded-md bg-surface text-gold flex items-center justify-center mt-0.5">
                            <Icon size={14} />
                          </div>
                          <div className="space-y-1 min-w-0">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                              {label}
                            </h4>
                            <p className="text-sm text-hair leading-relaxed max-w-prose">
                              {study[key as keyof typeof study] as string}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tier 5 — Supporting details. Objective, Scope, Challenge, and Key Learning
                        are real evidence, kept in full, but they're context rather than
                        decision-relevant content — progressive disclosure keeps them one click
                        away instead of competing with the outcome for attention. */}
                    <div className="mt-auto pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => toggleDetails(idx)}
                        aria-expanded={isOpen}
                        aria-controls={detailsId}
                        className="group w-full flex items-center justify-between text-left -mx-2 px-2 py-2.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-line/60"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted group-hover:text-gold transition-colors">
                          Supporting details
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-muted group-hover:text-gold transition-transform duration-300 ${
 isOpen ? "rotate-180 text-gold" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={detailsId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 space-y-5">
                              <div className="grid grid-cols-2 gap-6">
                                {summaryFields.map(({ key, label }) => (
                                  <div key={key} className="min-w-0">
                                    <h5 className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5">
                                      {label}
                                    </h5>
                                    <p className="text-sm text-hair leading-relaxed">
                                      {study[key as keyof typeof study] as string}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              <div className="flex gap-3">
                                <AlertTriangle size={16} className="flex-shrink-0 text-muted mt-0.5" />
                                <div className="space-y-1 min-w-0">
                                  <h5 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                    Challenge
                                  </h5>
                                  <p className="text-sm text-hair leading-relaxed">
                                    {study.challenge}
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-3 pt-5 border-t border-white/10">
                                <Lightbulb size={16} className="flex-shrink-0 text-gold mt-0.5" />
                                <p className="text-sm italic text-muted leading-relaxed">
                                  {study.learning}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
