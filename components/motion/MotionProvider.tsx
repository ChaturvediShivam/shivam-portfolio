"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { easeCalm } from "@/lib/ease";
import { bootMotion, disableMotion, whenMotion, type Engine } from "@/lib/motion-engine";

/**
 * Boots the scroll engine after hydration and wires the declarative bits:
 *
 *   data-reveal="up|grow|draw"  (+ data-delay)  scroll-in reveals
 *   data-split-lines                            masked line-by-line headings
 *
 * Content is always rendered visible by the server. Once the engine is up it
 * hides ONLY the elements still below the fold, then reveals them as they
 * arrive, so there is no hidden-until-JS content, no LCP cost and no layout
 * shift (transform/opacity only). Reduced motion never loads any of it.
 */
const START = "top 88%";
const SEC = { up: 0.32, grow: 0.36, draw: 0.36 } as const;

const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
const delayOf = (el: HTMLElement) => Math.min(0.3, Number(el.dataset.delay) || 0);

function initPage({ gsap, ScrollTrigger, SplitText }: Engine) {
  const ease = easeCalm;
  return gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      if (!belowFold(el)) return;
      const kind = (el.dataset.reveal || "up") as keyof typeof SEC;
      const delay = delayOf(el);
      let from: gsap.TweenVars;
      let to: gsap.TweenVars;
      let target: gsap.TweenTarget = el;
      if (kind === "grow") {
        from = { scaleX: 0, transformOrigin: "left center" };
        to = { scaleX: 1 };
      } else if (kind === "draw") {
        target = el.querySelectorAll("path");
        from = { strokeDasharray: 1, strokeDashoffset: 1 };
        to = { strokeDashoffset: 0 };
      } else {
        from = { opacity: 0, y: 12 };
        to = { opacity: 1, y: 0 };
      }
      gsap.set(target, from);
      ScrollTrigger.create({
        trigger: el,
        start: START,
        once: true,
        onEnter: () =>
          gsap.to(target, {
            ...to,
            duration: SEC[kind],
            delay,
            ease,
            stagger: kind === "draw" ? 0.18 : 0,
            clearProps: kind === "draw" ? "strokeDasharray" : "transform,opacity",
          }),
      });
    });

    // Headlines: SplitText lines inside overflow masks, below the fold only.
    gsap.utils.toArray<HTMLElement>("[data-split-lines]").forEach((el) => {
      if (!belowFold(el)) return;
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        linesClass: "split-line",
        maskClass: "split-mask",
        onSplit: (self) => {
          const tween = gsap.from(self.lines, { yPercent: 110, duration: 0.4, ease, stagger: 0.06, paused: true });
          const st = ScrollTrigger.create({ trigger: el, start: START, once: true, onEnter: () => tween.play() });
          // Already past the trigger when (re)split: show immediately, no replay.
          if (st.progress > 0 || !belowFold(el)) tween.progress(1);
          return tween;
        },
      });
    });
  });
}

export default function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      disableMotion();
      return;
    }
    const run = () => void bootMotion();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 300);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    let dead = false;
    let ctx: gsap.Context | undefined;
    whenMotion().then((e) => {
      if (!e || dead) return;
      ctx = initPage(e);
      e.ScrollTrigger.refresh();
    });
    return () => {
      dead = true;
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
