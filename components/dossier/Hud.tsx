"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS, pad2 } from "@/constants/dossier";

/**
 * The always-on HUD: initials badge, current section name and number, a thin
 * progress bar across the top, and a corner counter.
 *
 * The counter (inside the pill) reads "% read", the share of the page scrolled. There
 * is no honest "sources checked" figure anywhere in the work, so none is
 * invented. Everything here is decorative duplication of the headings, so it is
 * hidden from assistive tech. Only transforms and text are updated, one rAF per
 * scroll burst.
 */
export default function Hud() {
  const bar = useRef<HTMLDivElement>(null);
  const read = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (read.current) read.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // A thin band across the middle of the viewport decides the current section.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(SECTIONS.findIndex((s) => s.id === e.target.id));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });

    // Step aside while the footer is on screen, so the pill never covers its text.
    const footer = document.querySelector("footer");
    const endIo = new IntersectionObserver(([e]) => setAtEnd(e.isIntersecting), { threshold: 0 });
    if (footer) endIo.observe(footer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
      endIo.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const accent = SECTIONS[active]?.accent ?? "gold";
  return (
    <div data-acc={accent} aria-hidden="true">
      <div ref={bar} className="dsr-progress" />
      <div className="dsr-hud" data-hide={atEnd ? "1" : "0"}>
        <span className="dsr-badge">SC</span>
        <span className="dsr-hud-sec">
          {SECTIONS.map((s, i) => (
            <span key={s.id} data-on={i === active ? "1" : "0"}>
              <span className="dsr-lbl">{pad2(i + 1)} / {pad2(SECTIONS.length)}</span>{" "}
              <span className="dsr-lbl dsr-lbl-muted">{s.label}</span>
            </span>
          ))}
        </span>
        <span className="dsr-hud-read">
          <span className="dsr-lbl dsr-mono" ref={read}>000</span>
          <span className="dsr-lbl dsr-lbl-muted">% read</span>
        </span>
      </div>
    </div>
  );
}
