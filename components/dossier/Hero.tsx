import Image from "next/image";
import { DOSSIER_HERO } from "@/constants/dossier";
import { SITE_CONFIG } from "@/constants";

/**
 * 01 Subject. The name arrives from both sides (CSS, so the H1 is in the server
 * HTML and animates with no JS), the portrait sits between the two lines. On
 * desktop with motion allowed the stage is pinned (CSS sticky) and DossierMotion
 * drifts the lines apart as you scroll; everywhere else it is a plain screen.
 */
export default function Hero() {
  const { first, last, tag, photo, photoAlt, line } = DOSSIER_HERO;
  return (
    <section id="top" data-acc="gold" className="dsr-sec dsr-dots dsr-hero-outer" data-hero="outer">
      <div className="dsr-hero">
        <div className="dsr-hero-inner">
          <p className="dsr-lbl dsr-hero-tag">{tag}</p>
          <div className="dsr-stage">
            <h1
              className="dsr-name"
              aria-label={`${first} ${last}, research analyst who builds AI tools for research work`}
            >
              <span className="dsr-name-line first" aria-hidden="true"><span><span data-hero="l" style={{ display: "block" }}>{first}</span></span></span>
              <span className="dsr-name-line last" aria-hidden="true"><span><span data-hero="r" style={{ display: "block" }}>{last}</span></span></span>
            </h1>
            <div className="dsr-hero-photo" data-hero="photo">
              <span>
                <Image src={photo} alt={photoAlt} fill priority sizes="(min-width: 1024px) 18rem, 46vw" />
              </span>
            </div>
          </div>
          <p className="dsr-hero-line">{line}</p>
          <div className="dsr-hero-cta">
            <a href="#files" className="dsr-btn dsr-btn-primary">Open the case files</a>
            <a href={SITE_CONFIG.resumeUrl} download="Shivam-Chaturvedi-CV.pdf" className="dsr-btn">Download CV</a>
            <a href={SITE_CONFIG.linkedin} target="_blank" rel="noopener noreferrer" className="dsr-btn">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
