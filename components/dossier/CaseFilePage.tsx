import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { CASES, type CaseFile } from "@/constants/dossier";
import EscBack from "./EscBack";
import Cover from "./Cover";

/**
 * The case page: big title, one-line hook, STORY, KEY FINDINGS, TOOLS, a
 * gallery of real artefacts (a PDF cover page or a real app screen; never a
 * photo of a report page), links, previous/next case and "ESC · back to files".
 * Blocks with no real content (no findings, no artefacts) are skipped, not
 * padded; a case with no artefact gets a typographic cover instead.
 */
export default function CaseFilePage({ c }: { c: CaseFile }) {
  const at = CASES.findIndex((x) => x.slug === c.slug);
  const prev = CASES[(at - 1 + CASES.length) % CASES.length];
  const next = CASES[(at + 1) % CASES.length];
  return (
    <article className="dsr-case dsr-dots no-print" data-acc="champagne" aria-labelledby="case-h">
      <div className="dsr-case-wipe" aria-hidden="true" />
      <div className="dsr-wrap dsr-case-in">
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/#files" className="dsr-lbl dsr-lbl-muted">← All case files</Link>
          <EscBack />
        </div>

        <p className="dsr-lbl" style={{ marginTop: "2.5rem" }}>{c.no} · {c.kind} · {c.year}</p>
        <h1 id="case-h" className="dsr-case-title">{c.name}</h1>
        <p className="text-muted" style={{ fontSize: "1.2rem", maxWidth: "40rem", lineHeight: 1.5 }}>{c.hook}</p>

        {c.images.length === 0 && (
          <div className="dsr-case-cover">
            <Cover c={c} labelled />
          </div>
        )}

        <div className="dsr-case-cols">
          <section aria-labelledby="story-h">
            <h2 id="story-h" className="dsr-lbl">Story</h2>
            <div style={{ marginTop: "1rem", display: "grid", gap: "1rem", maxWidth: "40rem" }}>
              {c.story.map((p) => (
                <p key={p} style={{ lineHeight: 1.7 }}>{p}</p>
              ))}
            </div>
          </section>

          <div style={{ display: "grid", gap: "2.5rem", alignContent: "start" }}>
            {c.findings && (
              <section aria-labelledby="find-h">
                <h2 id="find-h" className="dsr-lbl">Key findings</h2>
                <ul style={{ listStyle: "none", margin: "1rem 0 0", padding: 0, display: "grid", gap: "0.75rem" }}>
                  {c.findings.map((f) => (
                    <li key={f.figure + f.text} className="dsr-find">
                      <p className="dsr-find-n">{f.figure}</p>
                      <p className="text-muted" style={{ marginTop: "0.45rem", fontSize: "0.92rem", lineHeight: 1.5 }}>{f.text}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="tools-h">
              <h2 id="tools-h" className="dsr-lbl">Tools</h2>
              <ul style={{ listStyle: "none", margin: "1rem 0 0", padding: 0, display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {c.tools.map((t) => (
                  <li key={t} className="dsr-tool">{t}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {c.images.length > 0 && (
          <section aria-labelledby="gal-h" style={{ marginTop: "3.5rem" }}>
            <h2 id="gal-h" className="dsr-lbl">{c.images.length > 1 ? "Artefacts" : "Artefact"}</h2>
            <div className="dsr-gallery">
              {c.images.map((im, i) => (
                <figure key={im.src}>
                  <Image src={im.src} alt={im.alt} width={im.width} height={im.height} sizes="(min-width: 768px) 46vw, 92vw" style={{ width: "100%", height: "auto" }} />
                  <figcaption className="dsr-lbl dsr-lbl-muted" style={{ padding: "0.6rem 0.8rem" }}>{String(i + 1).padStart(2, "0")} — {im.alt}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <div style={{ marginTop: "3rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          {c.links.map((l, i) => {
            const cls = `dsr-btn${i === 0 ? " dsr-btn-primary" : ""}`;
            const icon = l.download ? <Download size={16} aria-hidden="true" /> : l.external ? <ArrowUpRight size={16} aria-hidden="true" /> : null;
            return l.download ? (
              <a key={l.href} href={l.href} download className={cls}>{icon}{l.label}</a>
            ) : l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {l.label}{icon}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : l.href.startsWith("#") ? (
              <a key={l.href} href={l.href} className={cls}>{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className={cls}>{l.label}</Link>
            );
          })}
        </div>

        <nav aria-label="Other case files" className="dsr-case-nav">
          <Link href={`/work/${prev.slug}`} rel="prev">
            <span className="dsr-lbl dsr-lbl-muted">← Previous case</span>
            <span className="dsr-case-nav-name">{prev.name}</span>
          </Link>
          <Link href={`/work/${next.slug}`} rel="next" style={{ textAlign: "right" }}>
            <span className="dsr-lbl dsr-lbl-muted">Next case →</span>
            <span className="dsr-case-nav-name">{next.name}</span>
          </Link>
        </nav>
      </div>
    </article>
  );
}
