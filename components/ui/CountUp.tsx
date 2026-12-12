"use client";

import { useEffect, useRef } from "react";
import { whenMotion } from "@/lib/motion-engine";
import { easeCalm } from "@/lib/ease";

/**
 * "40+" counts up from 0 once, the first time it scrolls into view. The final
 * value is in the server HTML (and stays for reduced motion / no JS). A hidden
 * copy of it reserves the width, so the count never shifts the layout. If the
 * number is already on screen when the engine is ready it is left alone: a
 * count that restarts under the reader's eyes is a flicker, not a flourish.
 */
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const live = useRef<HTMLSpanElement>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const m = value.match(/^(\d+)(.*)$/);
  const target = m ? Number(m[1]) : 0;
  const suffix = m ? m[2] : "";

  useEffect(() => {
    if (!m) return;
    let dead = false;
    let kill: (() => void) | undefined;
    whenMotion().then((e) => {
      const el = wrap.current;
      const out = live.current;
      if (!e || dead || !el || !out) return;
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.9) return;
      out.textContent = `0${suffix}`;
      const obj = { n: 0 };
      const st = e.ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () =>
          e.gsap.to(obj, {
            n: target,
            duration: 0.4,
            ease: easeCalm,
            onUpdate: () => (out.textContent = `${Math.round(obj.n)}${suffix}`),
            onComplete: () => (out.textContent = value),
          }),
      });
      kill = () => st.kill();
    });
    return () => {
      dead = true;
      kill?.();
    };
  }, [m, target, suffix, value]);

  return (
    <span ref={wrap} className={`inline-grid tabular-nums ${className ?? ""}`}>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {value}
      </span>
      <span ref={live} className="col-start-1 row-start-1">
        {value}
      </span>
    </span>
  );
}
