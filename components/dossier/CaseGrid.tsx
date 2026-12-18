"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CASES, pad2, type CaseFile } from "@/constants/dossier";

/** A typographic stand-in for a case with no real screenshot (no image is invented). */
function Cover({ c }: { c: CaseFile }) {
  return (
    <div className="dsr-cover">
      <span className="dsr-lbl">{c.no} · {c.kind} · {c.year}</span>
      <span className="dsr-cover-title">{c.name}</span>
      <span className="dsr-lbl dsr-lbl-muted">{c.tools.slice(0, 3).join(" · ")}</span>
    </div>
  );
}

/**
 * 04 Case files. Desktop: a large preview on the left follows whichever tile is
 * hovered or focused (opacity crossfade). Mobile: each tile carries its own
 * thumbnail and summary. A tile is a real link to /work/[slug]; Enter opens it.
 */
export default function CaseGrid() {
  const [active, setActive] = useState(0);

  return (
    <section id="files" data-acc="champagne" className="dsr-sec dsr-dots dsr-files" aria-labelledby="files-h">
      <div className="dsr-wrap">
        <p className="dsr-lbl">File 04 · Case files · {pad2(CASES.length)}</p>
        <h2 id="files-h" className="dsr-h2" style={{ marginTop: "0.6rem", maxWidth: "16ch" }} data-split-lines>
          Open a file.
        </h2>

        <div className="dsr-files-grid">
          <div className="dsr-preview" aria-hidden="true">
            <div className="dsr-preview-frame">
              {CASES.map((c, i) => (
                <div key={c.slug} className="dsr-preview-layer" data-on={i === active ? "1" : "0"}>
                  {c.images[0] ? (
                    <Image src={c.images[0].src} alt="" fill sizes="(min-width: 1280px) 600px, 52vw" style={{ objectFit: "cover", objectPosition: "top" }} />
                  ) : (
                    <Cover c={c} />
                  )}
                </div>
              ))}
            </div>
            <div className="dsr-preview-cap">
              {CASES.map((c, i) => (
                <div key={c.slug} data-on={i === active ? "1" : "0"}>
                  <p className="dsr-lbl">{c.no} · {c.kind} · {c.year}</p>
                  <p style={{ marginTop: "0.4rem", maxWidth: "34rem" }} className="text-ink">{c.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <ul className="dsr-tiles">
            {CASES.map((c, i) => (
              <li key={c.slug} data-reveal="up" data-delay={Math.min(i, 3) * 0.05}>
                <Link
                  href={`/work/${c.slug}`}
                  className="dsr-tile"
                  data-active={i === active ? "1" : "0"}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="dsr-lbl">{c.no}</span>
                  <span>
                    <span className="dsr-tile-name">{c.name}</span>
                    <span className="dsr-lbl dsr-lbl-muted" style={{ display: "block", marginTop: "0.3rem" }}>{c.kind} · {c.year}</span>
                  </span>
                  <ArrowRight size={18} className="dsr-tile-arrow" aria-hidden="true" />
                  <span className="dsr-tile-thumb" aria-hidden="true">
                    {c.images[0] ? (
                      <Image src={c.images[0].src} alt="" fill sizes="(min-width: 640px) 560px, 92vw" style={{ objectFit: "cover", objectPosition: "top" }} />
                    ) : (
                      <Cover c={c} />
                    )}
                  </span>
                  <span className="dsr-tile-sum">{c.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
