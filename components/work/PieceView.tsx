import type { Block, Finding, Link as L, Piece } from "@/constants/independent-analysis";

/**
 * Renders one independent-analysis piece. Server component, no scroll
 * reveals: the same markup is printed to the downloadable PDF, and an element
 * waiting on a scroll trigger would stay invisible there.
 */

export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") ? (
          <strong key={i} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function Anchor({ link }: { link: L }) {
  if (!link.url) return <>{link.label}</>;
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-gold-line/60 underline-offset-2 hover:text-ink"
    >
      {link.label}
    </a>
  );
}

/** Explicit light/dark pairs so the chips pass contrast on both surfaces. */
export function SeverityChip({ level }: { level: Finding["severity"] }) {
  const tone =
    level === "HIGH"
      ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
      : "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200";
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 font-body text-[11px] font-semibold tracking-[0.12em] ${tone}`}>
      {level}
    </span>
  );
}

/** Left-rule colour per severity, as explicit light/dark pairs. */
export const SEVERITY_RULE = {
  HIGH: "border-red-700 dark:border-red-400",
  MEDIUM: "border-amber-600 dark:border-amber-400",
} as const;

export function CodeMismatch({ m }: { m: NonNullable<Finding["mismatch"]> }) {
  const Cell = ({ c, bad }: { c: typeof m.from; bad?: boolean }) => (
    <div className={`flex-1 rounded-sm border p-3 ${bad ? "border-red-700/50 dark:border-red-400/50" : "border-hair"} bg-surface`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{c.label}</p>
      <p className="mt-1 font-display text-2xl font-medium text-ink">{c.code}</p>
      <p className="mt-0.5 text-sm text-muted">{c.desc}</p>
    </div>
  );
  return (
    <div className="my-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-stretch" role="group" aria-label="Code mismatch">
      <Cell c={m.from} />
      <svg aria-hidden data-reveal="draw" viewBox="0 0 40 16" width="40" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="self-center text-gold-line sm:mx-1 rotate-90 sm:rotate-0">
        <path d="M2 8 H36" pathLength={1} />
        <path d="M30 3 L37 8 L30 13" pathLength={1} />
      </svg>
      <Cell c={m.to} bad />
    </div>
  );
}

function FindingCard({ f, withEvidence }: { f: Finding; withEvidence: boolean }) {
  return (
    <div data-reveal="up" className={`scroll-mt-28 border-l-4 pl-5 break-inside-avoid ${SEVERITY_RULE[f.severity]}`}>
      <article id={`finding-${f.n}`} className="scroll-mt-28">
      <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-xl font-medium text-ink md:text-2xl">
        <span className="text-gold">{f.n}</span>
        {f.title}
        <SeverityChip level={f.severity} />
      </h2>
      <dl className="mt-4 space-y-3 text-[15px] leading-relaxed">
        {f.rows.map((r, i) => (
          <div key={r.label} data-reveal="up" data-delay={0.05 + i * 0.05} className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted sm:pt-1">{r.label}</dt>
            <dd className="text-ink">
              <Rich text={r.text} />
            </dd>
          </div>
        ))}
      </dl>
      {f.mismatch && <CodeMismatch m={f.mismatch} />}
      {withEvidence && <p className="mt-3 text-xs text-gold">Evidence: {f.evidence} (screenshots in the PDF)</p>}
      </article>
    </div>
  );
}

export function Findings({ items, withEvidence }: { items: Finding[]; withEvidence: boolean }) {
  return (
    <div className="my-10">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Findings by severity">
        <table className="w-full min-w-[34rem] border-collapse text-left text-[15px]">
          <caption className="sr-only">Findings by severity</caption>
          <thead>
            <tr className="border-b border-ink/70 text-[11px] uppercase tracking-[0.14em] text-muted">
              <th scope="col" className="py-2 pr-3 font-semibold">#</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Finding</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Severity</th>
              <th scope="col" className="py-2 font-semibold">Profile</th>
            </tr>
          </thead>
          <tbody>
            {items.map((f, i) => (
              <tr key={f.n} data-reveal="up" data-delay={i * 0.08} className="border-b border-hair align-top">
                <td className="py-3 pr-3 text-muted">{Number(f.n)}</td>
                <td className="py-3 pr-4 text-ink">
                  <a href={`#finding-${f.n}`} className="underline decoration-hair underline-offset-4 hover:decoration-gold-line">
                    {f.summary}
                  </a>
                </td>
                <td className="py-3 pr-3"><SeverityChip level={f.severity} /></td>
                <td className="py-3 text-ink">{f.profile}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-10 space-y-12">
        {items.map((f) => (
          <FindingCard key={f.n} f={f} withEvidence={withEvidence} />
        ))}
      </div>
    </div>
  );
}

const HYD = [
  { name: "TCS HyperVault", mw: 1000, cls: "bg-gold-line" },
  { name: "Tillman", mw: 300, cls: "bg-gold-line/70" },
  { name: "Blackstone", mw: 150, cls: "bg-gold-line/50" },
  { name: "Ursa", mw: 100, cls: "bg-gold-line/30" },
];
const INDIA_MW = 1570;

function Bars({ b }: { b: Extract<Block, { t: "bars" }> }) {
  const caption = b.caption.split(/(\{\d+\})/).map((part, i) => {
    const m = part.match(/^\{(\d+)\}$/);
    return m ? <Anchor key={i} link={b.captionLinks[Number(m[1])]} /> : part;
  });
  return (
    <figure className="my-10 break-inside-avoid">
      <figcaption className="mb-4 text-sm font-semibold text-ink">{b.title}</figcaption>
      <div className="grid grid-cols-[6.5rem_1fr] items-center gap-x-3 gap-y-5 text-sm sm:grid-cols-[10rem_1fr]">
        <span className="text-ink">India, installed (Aug 2026)</span>
        <div className="flex items-center gap-3">
          <div style={{ width: "calc(100% - 3.5rem)" }}><div data-reveal="grow" role="img" aria-label="1,570 MW" className="h-7 w-full bg-ink/70 [print-color-adjust:exact]" /></div>
          <span className="font-semibold text-ink">1,570</span>
        </div>
        <span className="text-ink">Hyderabad, announced</span>
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-7 gap-px" style={{ width: `calc((100% - 3.5rem) * ${1550 / INDIA_MW})` }}>
              {HYD.map((s) => (
                <div key={s.name} className="h-full" style={{ width: `${(s.mw / 1550) * 100}%` }}>
                  <div data-reveal="grow" data-delay={0.08} role="img" aria-label={`${s.name} ${s.mw} MW`} className={`h-full ${s.cls} [print-color-adjust:exact]`} />
                </div>
              ))}
            </div>
            <span className="font-semibold text-ink">~1,550</span>
          </div>
          <p className="mt-2 flex flex-wrap justify-between gap-x-4 pr-14 text-xs text-muted">
            <span>TCS HyperVault 1,000</span>
            <span>Tillman 300 · Blackstone 150 · Ursa 100</span>
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs italic leading-relaxed text-muted">{caption}</p>
    </figure>
  );
}

function DataTable({ b, hasPdf }: { b: Extract<Block, { t: "table" }>; hasPdf: boolean }) {
  return (
    <div className="my-8 break-inside-avoid">
      {b.title && <p className="mb-2 text-sm font-semibold text-ink">{b.title}</p>}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={b.title ?? "Table"}>
        <table className="w-full min-w-[34rem] border-collapse text-left text-[14px] leading-snug">
          <thead>
            <tr className="border-y border-ink/70 text-ink">
              {b.head.map((h) => (
                <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((r, i) => (
              <tr key={i} className="border-b border-hair align-top">
                {r.map((c, j) => (
                  <td key={j} className="py-2.5 pr-4 text-ink"><Rich text={c} /></td>
                ))}
              </tr>
            ))}
            {b.foot && (
              <tr className="border-b border-ink/70">
                <td colSpan={b.head.length} className="py-2.5 text-ink"><Rich text={b.foot} /></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {(b.note || (hasPdf && b.pdfNote)) && (
        <p className="mt-2 text-xs italic leading-relaxed text-muted">
          {b.note}
          {hasPdf && b.pdfNote}
        </p>
      )}
    </div>
  );
}

const P = "my-4 text-base leading-[1.75] text-ink md:text-[17px]";

function BlockView({ b, piece }: { b: Block; piece: Piece }) {
  const hasPdf = Boolean(piece.pdf);
  switch (b.t) {
    case "p":
      return (
        <p className={P}>
          <Rich text={b.text} />
          {hasPdf && b.pdfNote}
        </p>
      );
    case "h3":
      return <h2 className="mt-10 mb-1 font-display text-xl font-medium text-ink md:text-2xl break-after-avoid">{b.text}</h2>;
    case "ol":
      return (
        <ol className="my-4 list-decimal space-y-1.5 pl-6 text-base leading-relaxed text-ink md:text-[17px]">
          {b.items.map((t) => <li key={t}><Rich text={t} /></li>)}
        </ol>
      );
    case "ul":
      return (
        <ul className="my-4 list-disc space-y-2.5 pl-6 text-base leading-relaxed text-ink marker:text-gold-line md:text-[17px]">
          {b.items.map((t) => <li key={t}><Rich text={t} /></li>)}
        </ul>
      );
    case "table":
      return <DataTable b={b} hasPdf={hasPdf} />;
    case "bars":
      return <Bars b={b} />;
    case "findings":
      return piece.findings ? <Findings items={piece.findings} withEvidence={hasPdf} /> : null;
  }
}

export default function PieceView({ piece, email }: { piece: Piece; email: string }) {
  return (
    <article className="work-article mx-auto max-w-3xl px-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">{piece.eyebrow}</p>
        <h1 className="mt-3 text-balance font-display text-3xl font-medium leading-[1.12] tracking-[-0.02em] text-ink md:text-5xl">
          {piece.title}
        </h1>
        {!piece.hideStandfirst && <p className="mt-4 text-lg leading-relaxed text-muted">{piece.standfirst}</p>}
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-y border-hair py-3 text-sm text-muted">
          <span><Rich text={piece.byline} /></span>
          <span>{piece.date}</span>
        </div>
        <p className="mt-3 text-sm font-medium text-ink">{piece.affiliation}</p>
      </header>

      {piece.scope && (
        <div className="mt-8 grid gap-4 rounded-sm border border-hair bg-surface p-5 md:grid-cols-3 break-inside-avoid">
          {piece.scope.map((s) => (
            <div key={s.label}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">{s.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      {piece.blocks.map((b, i) => <BlockView key={i} b={b} piece={piece} />)}

      {piece.closing && <p className={P}>{piece.closing}</p>}

      {piece.sources && (
        <section className="mt-10 border-t border-hair pt-5 break-inside-avoid">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{piece.sourcesTitle ?? "Sources"}</h2>
          <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted">
            {piece.sources.map((s) => (
              <li key={s.label}><Anchor link={s} /></li>
            ))}
          </ul>
          {piece.sourcesNote && <p className="mt-3 text-sm leading-relaxed text-muted">{piece.sourcesNote}</p>}
        </section>
      )}

      {piece.limitations && (
        <section className="mt-8 border-t border-hair pt-5 break-inside-avoid">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Limitations</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{piece.limitations}</p>
        </section>
      )}

      <footer className="mt-10 border-t border-hair pt-5 text-sm text-muted">
        {/* Repeats the line under the title; on paper it is shown once, at the top. */}
        <p className="print:hidden">{piece.affiliation}</p>
        <p className="mt-1 print:mt-0">
          Shivam Chaturvedi · <a className="underline underline-offset-2 hover:text-ink" href={`mailto:${email}`}>{email}</a>
        </p>
      </footer>
    </article>
  );
}
