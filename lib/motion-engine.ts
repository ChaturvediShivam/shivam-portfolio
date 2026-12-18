"use client";

import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";
import type { SplitText as Split } from "gsap/SplitText";
import type Lenis from "lenis";
import { easeCalm } from "@/lib/ease";

/**
 * The scroll-motion engine: GSAP + ScrollTrigger + SplitText + Lenis, loaded
 * AFTER hydration (idle) so none of it is in the initial JS. Everything that
 * needs it awaits `whenMotion()`, which resolves to the engine, or to null when
 * motion is off (reduced motion, or the chunk failed to load): callers then do
 * nothing and the page is its plain, fully visible self.
 */
export type Engine = { gsap: typeof Gsap; ScrollTrigger: typeof ST; SplitText: typeof Split; lenis: Lenis };

let resolveReady!: (e: Engine | null) => void;
const ready = new Promise<Engine | null>((r) => {
  resolveReady = r;
});
let engine: Engine | null = null;
let started = false;

export const whenMotion = () => ready;
export const getEngine = () => engine;

function mark(state: "on" | "off") {
  document.documentElement.dataset.motion = state;
}

export function disableMotion() {
  if (started) return;
  started = true;
  mark("off");
  resolveReady(null);
}

export async function bootMotion() {
  if (started) return;
  started = true;
  try {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
      import("lenis"),
    ]);
    gsap.registerPlugin(ScrollTrigger, SplitText);
    // On phones the address bar sliding in and out fires `resize`. Without this,
    // ScrollTrigger re-measures and resets every scrubbed tween each time, which
    // is what made the section ribbons jump. Width changes (rotation) still refresh.
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Lenis smooths the wheel; programmatic jumps (anchors, goTo) use the site curve.
    const lenis = new Lenis({ anchors: { duration: 0.8, easing: easeCalm }, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    engine = { gsap, ScrollTrigger, SplitText, lenis };
    mark("on");
    resolveReady(engine);
    // Fonts and images move layout; re-measure once they settle.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  } catch {
    mark("off");
    resolveReady(null);
  }
}

/** Scroll the page to `y`: through Lenis when it is running, natively otherwise. */
export function scrollToY(y: number) {
  if (engine) engine.lenis.scrollTo(y, { duration: 0.6, easing: easeCalm });
  else window.scrollTo({ top: y });
}
