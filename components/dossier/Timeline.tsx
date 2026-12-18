import Image from "next/image";
import { ROLES, CAREER_STATS, DOSSIER_HERO } from "@/constants/dossier";

/**
 * 02 Career. Desktop (motion allowed): the portrait stays pinned while each role
 * arrives as a tilted paper file card from alternating sides; a diagonal banner
 * announces the current role; the stats strip slides in last. All of that is
 * DossierMotion scrubbing transform/opacity over a CSS-sticky stage. Everywhere
 * else: the same content as a plain stack (cards fade in on mobile).
 */
export default function Timeline() {
  const current = ROLES.find((r) => r.current);
  return (
    <section id="career" data-acc="amber" className="dsr-sec dsr-dots dsr-career" aria-labelledby="career-h">
      <div className="dsr-tl-outer" data-tl="outer">
        <div className="dsr-tl-sticky" data-tl="stage">
          <div className="dsr-career-head">
            <p className="dsr-lbl">File 02 · Career</p>
            <h2 id="career-h" className="dsr-h2" style={{ marginTop: "0.6rem" }}>The record, in order.</h2>
          </div>

          <div className="dsr-tl-photo" aria-hidden="true">
            <Image src={DOSSIER_HERO.photo} alt="" fill sizes="30vw" style={{ objectFit: "cover" }} />
            <div className="dsr-tl-photo-cap">
              <span className="dsr-lbl">Subject</span>
              <span className="dsr-lbl dsr-lbl-muted"> · {DOSSIER_HERO.first} {DOSSIER_HERO.last}</span>
            </div>
          </div>

          <div className="dsr-tl-cards">
            {ROLES.map((r, i) => (
              <article key={r.no} className="dsr-card" data-tl-card={i} data-m-reveal>
                <p className="dsr-lbl">
                  File {r.no} · {r.dates}
                  {r.current && <span> · Current</span>}
                </p>
                <h3>{r.title}</h3>
                <p className="dsr-lbl dsr-lbl-muted" style={{ textTransform: "none", letterSpacing: "0.04em" }}>{r.org}</p>
                <ul>
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {current && (
            <div className="dsr-banner" data-tl="banner" data-tl-for={ROLES.indexOf(current)} aria-hidden="true">
              <span>Current role · {current.org.split(" (")[0]}</span>
            </div>
          )}

          <dl className="dsr-stats" data-tl="stats" data-m-reveal>
            {CAREER_STATS.map((s) => (
              <div key={s.label}>
                <dt className="dsr-lbl dsr-lbl-muted" style={{ marginTop: "0.4rem" }}>{s.label}</dt>
                <dd className="dsr-stat-n" style={{ margin: 0 }}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
