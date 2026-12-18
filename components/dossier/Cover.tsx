import type { CaseFile } from "@/constants/dossier";

/**
 * A typographic stand-in for a case with no real artefact (no image is invented).
 * On the case page it is the cover and is announced as an image; inside the grid
 * it sits in aria-hidden panels, so `labelled` stays off there.
 */
export default function Cover({ c, labelled = false }: { c: CaseFile; labelled?: boolean }) {
  return (
    <div
      className="dsr-cover"
      {...(labelled ? { role: "img", "aria-label": `Cover for the ${c.name} case file: ${c.kind.toLowerCase()}, ${c.year}` } : {})}
    >
      <span className="dsr-lbl">{c.no} · {c.kind} · {c.year}</span>
      <span className="dsr-cover-title">{c.name}</span>
      <span className="dsr-lbl dsr-lbl-muted">{c.tools.slice(0, 3).join(" · ")}</span>
    </div>
  );
}
