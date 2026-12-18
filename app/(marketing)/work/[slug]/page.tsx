import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { SITE_CONFIG } from "@/constants";
import { ANALYSIS_EMAIL, getPiece } from "@/constants/independent-analysis";
import { CASES, getCase } from "@/constants/dossier";
import PieceView from "@/components/work/PieceView";
import CaseFilePage from "@/components/dossier/CaseFilePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const c = getCase(slug);
  if (!c) return {};
  const piece = getPiece(slug);
  const url = `${SITE_CONFIG.url}/work/${slug}`;
  const title = `${piece?.title ?? c.name} — ${SITE_CONFIG.name}`;
  const description = piece?.standfirst ?? c.description;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_CONFIG.name, type: "article" },
  };
}

/**
 * /work/[slug]: the case file (summary, findings, tools, screenshots, links)
 * for all seven cases. The four independent analyses keep their full report,
 * unchanged, directly below it, so existing links and the PDF print layout still
 * work. Printing hides the case-file part (see .dsr-case in app/dossier.css).
 */
export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const c = getCase(slug);
  if (!c) notFound();
  const piece = getPiece(slug);

  return (
    <>
      <CaseFilePage c={c} />
      {piece && (
        <div id="report" className="work-page bg-paper pb-24 pt-10">
          <div className="no-print mx-auto mb-8 flex max-w-3xl items-center justify-between gap-4 px-6 text-sm">
            <Link href="/#files" className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
              <ArrowLeft size={14} aria-hidden /> Case files
            </Link>
            {piece.pdf && (
              <a href={piece.pdf} download className="inline-flex items-center gap-1.5 font-medium text-gold hover:text-ink">
                <Download size={14} aria-hidden /> Download PDF
              </a>
            )}
          </div>
          <PieceView piece={piece} email={ANALYSIS_EMAIL} />
        </div>
      )}
    </>
  );
}
