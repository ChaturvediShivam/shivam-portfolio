"use client";

import Link from "next/link";
import { SITE_CONFIG, HERO_CONTENT } from "@/constants";
import { Briefcase } from "lucide-react";
import { LinkedinIcon } from "@/components/ui/LinkedinIcon";

export default function Footer() {
  return (
    <footer className="border-t border-gold-line/15 bg-paper transition-colors duration-300">
      <div className="section-container pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          {/* Brand — the closing signature, given the same lockup as the navbar's
              opening one so the site visibly bookends itself. */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold tracking-tight text-ink ">
                {SITE_CONFIG.name}
              </p>
              <span aria-hidden="true" className="h-4 w-px bg-muted " />
              <span className="text-xs uppercase tracking-widest text-muted ">
                Research & AI
              </span>
            </div>
            <p className="text-muted max-w-sm leading-relaxed">
              Helping leadership and advisory teams make sharper decisions through market intelligence, due diligence, and competitive research.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.16em] text-muted mb-4">
              Quick Links
            </p>
            <ul className="space-y-2.5 text-sm text-muted ">
              <li><Link href="/#career" className="hover:text-gold transition-colors duration-200 ease-calm">Career</Link></li>
              <li><Link href="/#files" className="hover:text-gold transition-colors duration-200 ease-calm">Case files</Link></li>
              <li><Link href="/validate-before-you-build" className="hover:text-gold transition-colors duration-200 ease-calm">Validate Before You Build</Link></li>
              {/* Research Notes (/blog) is withheld while its three notes are
                  unwritten — see the note above NAV_LINKS in constants/index.ts.
                  Restore by re-adding the <li> here. */}
              <li><Link href="/#contact" className="hover:text-gold transition-colors duration-200 ease-calm">Contact</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.16em] text-muted mb-4">
              Availability
            </p>
            <p className="text-sm text-muted leading-relaxed">
              Open to AI research, market intelligence and competitive intelligence roles, and to advisory engagements.
            </p>
          </div>
        </div>

        {/* Closing credentials — the same real figures Hero opens with, echoed quietly
            here rather than restated with new copy, so the page visibly bookends itself. */}
        <div className="grid grid-cols-3 gap-4 sm:gap-8 py-8 border-t border-hair mb-8">
          {HERO_CONTENT.metrics.map((metric, idx) => (
            <div key={idx}>
              <p className="text-lg font-semibold text-ink tracking-tight tabular-nums">
                {metric.value}
              </p>
              <p className="text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.16em] text-muted font-medium mt-0.5">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-hair gap-4">
          <p className="text-xs text-muted ">
            © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-gold transition-colors duration-200 ease-calm">
              Privacy
            </Link>
          </p>
          <div className="flex gap-3">
            <Link
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex items-center justify-center w-9 h-9 rounded-full border border-hair text-muted hover:border-gold-line hover:text-gold transition-colors duration-200 ease-calm"
            >
              <LinkedinIcon size={16} aria-hidden="true" />
            </Link>
            <Link
              href={SITE_CONFIG.contra}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contra"
              className="flex items-center justify-center w-9 h-9 rounded-full border border-hair text-muted hover:border-gold-line hover:text-gold transition-colors duration-200 ease-calm"
            >
              <Briefcase size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
