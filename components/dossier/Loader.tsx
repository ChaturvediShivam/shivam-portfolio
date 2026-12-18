"use client";

import { useEffect, useRef, useState } from "react";
import { easeCalm } from "@/lib/ease";

/**
 * First-visit loader: a gold diagonal band, "OPENING FILE" then "CASE OPEN", a
 * % counter and four checks. About 1.4s end to end, skippable (button or Esc).
 *
 * It is only visible when the inline script on the home page set
 * html[data-loader="1"] (first visit, motion allowed, no #hash). That decision is
 * made before first paint, so there is no flash for returning visitors. The
 * overlay is plain CSS + this small effect: it does not wait for GSAP.
 */
const CHECKS = ["Fonts", "Sources", "Evidence", "Analyst"] as const;
const COUNT_MS = 900;

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<() => void>(() => {});
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (document.documentElement.dataset.loader !== "1") {
      setGone(true);
      return;
    }
    const num = el.querySelector<HTMLElement>("[data-n]");
    const checks = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
    let raf = 0;
    let t0 = 0;
    let finished = false;
    const timers: number[] = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      try {
        localStorage.setItem("dossier:seen", "1");
      } catch {}
      el.dataset.out = "1";
      window.setTimeout(() => {
        delete document.documentElement.dataset.loader;
        setGone(true);
      }, 290);
    };

    finishRef.current = finish;

    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / COUNT_MS);
      const v = Math.round(easeCalm(p) * 100);
      if (num) num.textContent = String(v).padStart(3, "0");
      checks.forEach((c, i) => {
        if (v >= (i + 1) * 25) c.dataset.done = "1";
      });
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        el.dataset.phase = "case";
        timers.push(window.setTimeout(finish, 200));
      }
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    skip.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="dsr-loader" role="dialog" aria-modal="true" aria-label="Opening the case file" data-phase="open">
      <div className="dsr-loader-band" aria-hidden="true">
        <span className="dsr-loader-word" data-w="open">OPENING FILE</span>
        <span className="dsr-loader-word" data-w="case">CASE OPEN</span>
      </div>
      <div className="dsr-loader-meta">
        <div className="dsr-loader-count" aria-hidden="true">
          <span data-n>000</span>
          <span className="dsr-lbl">%</span>
        </div>
        <ul className="dsr-loader-checks" aria-hidden="true">
          {CHECKS.map((c) => (
            <li key={c} data-c data-done="0" className="dsr-lbl dsr-lbl-muted">
              <span>✓</span> {c}
            </li>
          ))}
        </ul>
      </div>
      <button ref={skip} type="button" className="dsr-loader-skip dsr-lbl dsr-lbl-muted" onClick={() => finishRef.current()}>
        Skip · Esc
      </button>
    </div>
  );
}
