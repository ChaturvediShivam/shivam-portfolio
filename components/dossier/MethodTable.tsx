import { METHOD_ROWS } from "@/constants/dossier";

/**
 * 03 Method. One row per group of skills in the evidence map; one numbered step
 * per skill. Hover or keyboard focus highlights the row and lights its steps
 * one by one (CSS only: opacity and transform, staggered by --i). On touch
 * devices and with reduced motion every step is simply lit.
 */
export default function MethodTable() {
  return (
    <section id="methods" data-acc="bronze" className="dsr-sec dsr-dots dsr-methods" aria-labelledby="methods-h">
      <div className="dsr-wrap">
        <p className="dsr-lbl">File 03 · Method</p>
        <h2 id="methods-h" className="dsr-h2" style={{ marginTop: "0.6rem", maxWidth: "20ch" }} data-split-lines>
          How a question becomes evidence.
        </h2>
        <p style={{ marginTop: "1rem", maxWidth: "40rem" }} className="text-muted">
          Six groups of methods, each as the steps I actually run. Hover or tab to a row to light them in order.
        </p>

        <ul className="dsr-table">
          {METHOD_ROWS.map((row) => (
            <li key={row.key} className="dsr-row" tabIndex={0} data-reveal="up">
              <div>
                <p className="dsr-lbl">{row.steps.length} steps</p>
                <h3 className="dsr-row-label" style={{ marginTop: "0.3rem" }}>{row.label}</h3>
              </div>
              <ol className="dsr-steps">
                {row.steps.map((st, i) => (
                  <li key={st.skill} className="dsr-step" style={{ ["--i" as string]: i }}>
                    <span className="dsr-ico dsr-mono" aria-hidden="true"><span>{String(i + 1).padStart(2, "0")}</span></span>
                    <span className="dsr-step-name">{st.skill}</span>
                  </li>
                ))}
              </ol>
              <p className="dsr-row-src">
                <span className="dsr-lbl dsr-lbl-muted" style={{ display: "block", marginBottom: "0.2rem" }}>From</span>
                {row.sources.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
