"use client";

import * as React from "react";
import type { DemoAnalysisData } from "@/lib/demo/analysis";

/**
 * The analysis, once it exists.
 *
 * Structured so the free half is always complete on its own: the score, the
 * breakdown, the matched and missing skills all come from the deterministic
 * engine and are rendered before anything AI-shaped. If the review is missing,
 * one sentence says so and nothing else about the page changes — no empty
 * panel, no spinner that never resolves, no apology occupying the space where
 * the answer should be.
 */

export interface DemoResultsProps {
  data: DemoAnalysisData;
}

const CATEGORY_LABELS: Record<string, string> = {
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  keywords: "Keywords",
  responsibilities: "Responsibilities",
};

export const DemoResults = React.forwardRef<HTMLDivElement, DemoResultsProps>(
  function DemoResults({ data }, ref) {
    const { analysis, aiInsights, aiNote } = data;

    return (
      <div ref={ref} tabIndex={-1} className="mt-10 flex flex-col gap-8 focus:outline-none">
        <section aria-labelledby="demo-score-heading">
          <h2
            id="demo-score-heading"
            className="font-display text-sm font-medium text-ink "
          >
            Match score
          </h2>

          <p className="mt-2 flex items-baseline gap-2">
            {/* The number is text first. The bar below is decoration and is
                hidden from assistive tech rather than duplicated into it. */}
            <span className="text-4xl font-bold tabular-nums text-ink ">
              {analysis.overallScore}
            </span>
            <span className="text-sm text-muted ">/ 100</span>
          </p>
          <p className="mt-1 text-xs text-muted ">
            Computed on the server from the resume text. No model involved.
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {analysis.breakdown.map((entry) => (
              <div
                key={entry.category}
                className="rounded-sm border border-hair p-3 "
              >
                <dt className="text-xs text-muted ">
                  {CATEGORY_LABELS[entry.category] ?? entry.category}
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-ink ">
                  {entry.score}
                </dd>
                <div
                  aria-hidden="true"
                  className="mt-2 h-1 rounded-full bg-hair "
                >
                  <div
                    className="h-1 rounded-full bg-gold-line"
                    style={{ width: `${Math.min(100, Math.max(0, entry.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="demo-matched-heading">
            <h3
              id="demo-matched-heading"
              className="font-display text-sm font-medium text-ink "
            >
              Matched ({analysis.skillMatches.length})
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {analysis.skillMatches.map((match) => (
                <li
                  key={match.skill}
                  className="rounded-full border border-emerald-300/60 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-900 "
                >
                  {match.displayName}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="demo-missing-heading">
            <h3
              id="demo-missing-heading"
              className="font-display text-sm font-medium text-ink "
            >
              Missing ({analysis.missingSkills.length})
            </h3>
            <ul className="mt-3 flex flex-col gap-2">
              {analysis.missingSkills.map((gap) => (
                <li key={gap.skill} className="text-xs text-muted ">
                  <span className="font-medium text-ink ">
                    {gap.displayName}
                  </span>
                  <span className="ml-2 rounded border border-hair px-1 py-0.5 text-xs uppercase tracking-wide ">
                    {gap.importance}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="demo-ai-heading">
          <h2
            id="demo-ai-heading"
            className="font-display text-sm font-medium text-ink "
          >
            AI review
          </h2>

          {aiInsights ? (
            <div className="mt-3 flex flex-col gap-5">
              <p className="text-sm leading-relaxed text-muted ">
                {aiInsights.overallSummary}
              </p>

              {aiInsights.strengths.length > 0 && (
                <div>
                  <h3 className="font-display text-xs font-medium uppercase tracking-wide text-muted ">
                    Strengths
                  </h3>
                  <ul className="mt-2 flex flex-col gap-3">
                    {aiInsights.strengths.map((item, index) => (
                      <li key={`${item.headline}-${index}`} className="text-sm">
                        <p className="font-medium text-ink ">
                          {item.headline}
                        </p>
                        <p className="mt-0.5 text-muted ">
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {aiInsights.weaknesses.length > 0 && (
                <div>
                  <h3 className="font-display text-xs font-medium uppercase tracking-wide text-muted ">
                    Gaps
                  </h3>
                  <ul className="mt-2 flex flex-col gap-3">
                    {aiInsights.weaknesses.map((item, index) => (
                      <li key={`${item.headline}-${index}`} className="text-sm">
                        <p className="font-medium text-ink ">
                          {item.headline}
                        </p>
                        <p className="mt-0.5 text-muted ">
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* The provenance strip. Cheap to render and the detail that tells
                  an engineer this is a real pipeline rather than a mock. */}
              <p className="text-xs text-muted ">
                {aiInsights.aiProvider} · {aiInsights.aiModel} · prompt{" "}
                {aiInsights.aiPromptVersion}
              </p>
            </div>
          ) : (
            <p
              className="mt-3 rounded-sm border border-hair bg-paper p-4 text-sm text-muted "
              role="status"
            >
              {aiNote ?? "AI review is temporarily unavailable."}{" "}
              {/* Full-strength slate, not /80: at 80% opacity axe measured this
                  at 3.13 against the panel, under the 4.5 AA needs for body
                  text. The de-emphasis was not worth an unreadable sentence. */}
              <span className="text-muted ">
                The score above is unaffected.
              </span>
            </p>
          )}
        </section>
      </div>
    );
  },
);
