import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { SITE_CONFIG } from "@/constants";
import { ANALYSIS_EMAIL, INDEPENDENT_ANALYSIS, getPiece } from "@/constants/independent-analysis";
import PieceView from "@/components/work/PieceView";

export const dynamicParams = false;

export function generateStaticParams() {
  return INDEPENDENT_ANALYSIS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const piece = getPiece((await params).slug);
  if (!piece) return {};
  const url = `${SITE_CONFIG.url}/work/${piece.slug}`;
  const title = `${piece.title} — ${SITE_CONFIG.name}`;
  return {
    title,
    description: piece.standfirst,
    alternates: { canonical: url },
    openGraph: { title, description: piece.standfirst, url, siteName: SITE_CONFIG.name, type: "article" },
  };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const piece = getPiece((await params).slug);
  if (!piece) notFound();

  return (
    <div className="work-page bg-paper pb-24 pt-28 md:pt-32">
      <div className="no-print mx-auto mb-8 flex max-w-3xl items-center justify-between gap-4 px-6 text-sm">
        <Link href="/#independent-analysis" className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> Independent analysis
        </Link>
        {piece.pdf && (
          <a href={piece.pdf} download className="inline-flex items-center gap-1.5 font-medium text-gold hover:text-ink">
            <Download size={14} aria-hidden /> Download PDF
          </a>
        )}
      </div>
      <PieceView piece={piece} email={ANALYSIS_EMAIL} />
    </div>
  );
}
