"use client";

import { SITE_CONFIG, RESEARCH_NOTES } from "@/constants";
import { Card } from "@/components/ui/Card";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import Link from "next/link";

export default function ResearchNotesPage() {
  return (
    <div className="section-container py-24">
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex p-3 rounded-2xl bg-gold-line/10 text-gold mb-4">
          <BookOpen size={32} />
        </div>
        <h1 className="font-display text-4xl font-medium text-ink ">Research Notes</h1>
        <p className="text-lg text-muted ">
          Practical notes on research methods, verification, and turning information into useful insights.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {RESEARCH_NOTES.map((note, idx) => (
          <Card key={idx} className="group relative flex flex-col h-full bg-surface border-hair ">
            {/* Stretched link — the whole card already signals clickability via hover; this makes that real without giving screen readers a second, redundant link. */}
            <Link href={`/blog/${note.slug}`} className="absolute inset-0" aria-hidden="true" tabIndex={-1} />
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-gold px-2 py-1 rounded bg-gold-line/10">
                {note.category}
              </span>
              <div className="flex items-center gap-1 text-xs text-muted ">
                <Clock size={12} />
                <span>{note.status}</span>
              </div>
            </div>
            <h2 className="font-display text-xl font-medium mb-3 text-ink group-hover:text-gold transition-colors">
              {note.title}
            </h2>
            <p className="text-muted text-sm leading-relaxed mb-8 flex-1">
              {note.summary}
            </p>
            <Link href={`/blog/${note.slug}`} className="relative flex items-center gap-2 text-sm font-bold text-gold group-hover:gap-3 transition-all">
              Read Note <ArrowUpRight size={16} />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
