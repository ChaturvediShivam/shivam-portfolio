"use client";

import { useEffect } from "react";
import { whenMotion } from "@/lib/motion-engine";
import { easeCalm } from "@/lib/ease";

/**
 * Scroll motion for the homepage, on the site's existing engine (GSAP +
 * ScrollTrigger + Lenis, loaded after hydration). Renders nothing.
 *
 * Pinning itself is CSS (position: sticky inside a tall wrapper, decided by the
 * same media query used here), so layout never depends on JS. This only scrubs
 * transform and opacity over those stages. `whenMotion()` resolves to null for
 * reduced motion or a failed engine load: then nothing here runs and the page is
 * the plain, fully visible stack.
 *
 *   desktop (>=1024w, >=720h): hero drift, career timeline
 *   mouse or trackpad:        ribbon drift, scroll-linked
 *   touch:                    ribbon marquee is pure CSS; the effect below only pauses it off-screen
 *   anything else:            simple fade/slide for [data-m-reveal]
 */
export default function DossierMotion() {
  // Touch ribbons loop in CSS. Pause the ones off-screen to save battery (no scroll handler: IntersectionObserver).
  useEffect(() => {
    if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).toggleAttribute("data-off", !e.isIntersecting);
    });
    document.querySelectorAll(".dsr-wipe").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let dead = false;
    let mm: gsap.MatchMedia | undefined;

    whenMotion().then((engine) => {
      if (!engine || dead) return;
      const { gsap, ScrollTrigger } = engine;
      const q = <T extends HTMLElement = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
      mm = gsap.matchMedia();

      // Diagonal banners: the text track drifts sideways as the band passes.
      // Mouse and trackpad only. Touch scrolling runs on the compositor while a
      // scrub runs on the main thread, so on a phone a scrub lags the page and
      // reads as flicker: touch gets the CSS marquee instead.
      mm.add("(hover: hover) and (pointer: fine)", () => {
        q("[data-wipe-track]").forEach((track) => {
          gsap.fromTo(
            track,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: track.closest(".dsr-wipe"), start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });

      mm.add("(min-width: 1024px) and (min-height: 720px)", () => {
        // 01 Hero: the two name lines drift apart, the portrait zooms inside its frame.
        const hero = document.querySelector<HTMLElement>('[data-hero="outer"]');
        if (hero) {
          const img = hero.querySelector('[data-hero="photo"] img');
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 0.5 },
            })
            .to('[data-hero="l"]', { xPercent: -12 }, 0)
            .to('[data-hero="r"]', { xPercent: 12 }, 0)
            .to(img, { scale: 1.12 }, 0);
        }

        // 02 Career: cards arrive from alternating sides; banner; stats strip.
        const outer = document.querySelector<HTMLElement>('[data-tl="outer"]');
        if (outer) {
          const cards = q("[data-tl-card]");
          const banner = document.querySelector<HTMLElement>('[data-tl="banner"]');
          const stats = document.querySelector<HTMLElement>('[data-tl="stats"]');
          const tilt = [-2.4, 2.1, -1.5];
          const STEP = 1.5;
          const vw = () => window.innerWidth;

          gsap.set(cards, { autoAlpha: 0 });
          if (stats) gsap.set(stats, { yPercent: 170 });
          if (banner) gsap.set(banner, { rotation: -5, x: 0, xPercent: -130 });

          const tl = gsap.timeline({
            defaults: { ease: easeCalm },
            scrollTrigger: { trigger: outer, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
          });

          cards.forEach((card, i) => {
            const side = i % 2 === 0 ? -1 : 1;
            const t = i * STEP;
            tl.fromTo(
              card,
              { x: () => side * vw() * 0.55, y: 70, rotation: side * 16, autoAlpha: 0 },
              { x: 0, y: 0, rotation: tilt[i % tilt.length], autoAlpha: 1, duration: 1 },
              t,
            );
            // Only the active card is ever visible: the previous one is fully gone
            // (opacity 0 and visibility hidden) before the next settles, so its text
            // can never show through. autoAlpha sets visibility along with opacity.
            if (i > 0) tl.to(cards[i - 1], { y: -40, scale: 0.94, autoAlpha: 0, duration: 0.5 }, t);
          });

          if (banner) {
            const at = Number(banner.dataset.tlFor) * STEP;
            tl.to(banner, { xPercent: 0, duration: 0.6 }, at - 0.55).to(banner, { xPercent: 130, duration: 0.6 }, at + 0.55);
          }
          const end = (cards.length - 1) * STEP + 1.2;
          if (stats) tl.to(stats, { yPercent: 0, duration: 0.9 }, end);
          tl.to({}, { duration: 0.6 }, end + 0.9); // hold the finished page before it unpins
        }
      });

      // Mobile / short screens: no pinning, a simple fade-and-slide on first sight.
      mm.add("(max-width: 1023px), (max-height: 719px)", () => {
        q("[data-m-reveal]").forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
          gsap.set(el, { opacity: 0, y: 18 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.4, ease: easeCalm, clearProps: "transform,opacity" }),
          });
        });
      });

      ScrollTrigger.refresh();
    });

    return () => {
      dead = true;
      mm?.revert();
    };
  }, []);

  return null;
}
