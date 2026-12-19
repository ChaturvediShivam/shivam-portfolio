import { SECTIONS, pad2, type Accent } from "@/constants/dossier";

/**
 * The diagonal banner between two sections. Static markup: a gold band cut at
 * an angle, carrying the next file's number and name. On desktop with motion on,
 * DossierMotion slides the text track sideways as it scrolls past. On touch
 * devices CSS loops the track instead (see .dsr-wipe-track in dossier.css): the
 * second group is the seamless-loop copy, hidden from screen readers.
 */
export default function Wipe({ to }: { to: number }) {
  const s = SECTIONS[to];
  const text = `FILE ${pad2(to + 1)} — ${s.label}`;
  return (
    <div className="dsr-wipe" data-acc={s.accent satisfies Accent} aria-hidden="true">
      <div className="dsr-wipe-band">
        <div className="dsr-wipe-track" data-wipe-track>
          {[false, true].map((dup) => (
            <div key={String(dup)} className="dsr-wipe-group" {...(dup ? { "aria-hidden": "true", "data-dup": "" } : {})}>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i}>{text}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
