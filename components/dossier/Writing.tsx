import Link from "next/link";
import { WRITING } from "@/constants/dossier";

/**
 * 05 Writing and downloads: the published analyses and the Research Playbook,
 * as staggered numbered paper cards. Notes that are not written yet are not
 * listed.
 */
export default function Writing() {
  return (
    <section id="writing" data-acc="amber" className="dsr-sec dsr-dots dsr-writing" aria-labelledby="writing-h">
      <div className="dsr-wrap">
        <p className="dsr-lbl">File 05 · Writing &amp; downloads</p>
        <h2 id="writing-h" className="dsr-h2" style={{ marginTop: "0.6rem", maxWidth: "18ch" }} data-split-lines>
          Put on paper.
        </h2>

        <ol className="dsr-papers">
          {WRITING.map((w, i) => {
            const body = (
              <>
                <span className="dsr-paper-no" aria-hidden="true">{w.no}</span>
                <h3>{w.title}</h3>
                <p className="dsr-lbl dsr-lbl-muted" style={{ marginBottom: "0.6rem" }}>{w.meta}</p>
                <p>{w.line}</p>
                <span className="dsr-paper-cta dsr-lbl">{w.cta} →</span>
              </>
            );
            return (
              <li key={w.no} data-reveal="up" data-delay={(i % 3) * 0.08}>
                {w.download ? (
                  <a className="dsr-paper" href={w.href} download>{body}</a>
                ) : (
                  <Link className="dsr-paper" href={w.href}>{body}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
