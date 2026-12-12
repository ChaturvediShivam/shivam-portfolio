/**
 * The site's one easing curve: cubic-bezier(0.22, 1, 0.36, 1).
 *
 * The same four numbers drive CSS (`--ease-calm`, tailwind `ease-calm`),
 * Framer Motion (`EASE_CALM` in lib/motion.ts) and GSAP/Lenis (`easeCalm`
 * below, a function because GSAP's CustomEase plugin is not in the bundle).
 */
export const EASE_POINTS = [0.22, 1, 0.36, 1] as const;

/** cubic-bezier(x1, y1, x2, y2) as an easing function t -> y (Newton + bisection). */
export function bezierEase(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-6) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    while (lo < hi) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-6) break;
      if (x > v) lo = t;
      else hi = t;
      t = (hi - lo) / 2 + lo;
      if (hi - lo < 1e-7) break;
    }
    return sy(t);
  };
}

export const easeCalm = bezierEase(...EASE_POINTS);
