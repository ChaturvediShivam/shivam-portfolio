import { FIXED_OFFER, SERVICE_PICKS } from "@/constants/dossier";

/**
 * 06 Services: one fixed-price offer (booked on Contra), four of the site's
 * existing services, and one way to ask (the Contact section).
 */
export default function Services() {
  return (
    <section id="services" data-acc="bronze" className="dsr-sec dsr-dots dsr-services" aria-labelledby="services-h">
      <div className="dsr-wrap">
        <p className="dsr-lbl">File 06 · Services</p>
        <h2 id="services-h" className="dsr-h2" style={{ marginTop: "0.6rem", maxWidth: "18ch" }} data-split-lines>
          What I can do for you.
        </h2>

        <div className="dsr-svc dsr-offer" data-m-reveal>
          <div>
            <h3>{FIXED_OFFER.title}</h3>
            <p>{FIXED_OFFER.desc}</p>
          </div>
          <div className="dsr-offer-buy">
            <p className="dsr-mono">{FIXED_OFFER.price}</p>
            <a href={FIXED_OFFER.href} target="_blank" rel="noopener noreferrer" className="dsr-btn dsr-btn-primary">
              {FIXED_OFFER.cta}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <ol className="dsr-svc-grid" style={{ marginTop: "1.1rem" }}>
          {SERVICE_PICKS.map((s) => (
            <li key={s.no} className="dsr-svc" data-m-reveal>
              <span className="dsr-svc-no dsr-mono" aria-hidden="true">{s.no}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </li>
          ))}
        </ol>

        <p style={{ marginTop: "2.25rem" }}>
          <a href="#contact" className="dsr-btn dsr-btn-primary">Start a file with me</a>
        </p>
      </div>
    </section>
  );
}
