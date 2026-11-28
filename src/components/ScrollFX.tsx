"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIntro } from "./IntroContext";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-wide scroll motion, driven by data attributes so sections stay declarative:
 *   data-reveal            fade + rise once when it enters
 *   data-reveal="stagger"  same, applied to each direct child in turn
 *   data-wipe              project demos open like a cut-in: clip + scale, scrubbed to scroll
 *   data-parallax="0.15"   drifts against the scroll by that fraction of its height
 * Everything is set up from JS, so content stays visible if scripts fail,
 * and nothing runs for visitors who prefer reduced motion.
 */
export function ScrollFX() {
  const { introDone } = useIntro();

  useGSAP(
    () => {
      if (!introDone) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const targets = el.dataset.reveal === "stagger" ? Array.from(el.children) : el;
        gsap.from(targets, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(10% 8% 10% 8% round 28px)", scale: 0.94, y: 40 },
          {
            clipPath: "inset(-15% -15% -15% -15% round 16px)",
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 98%", end: "top 50%", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = parseFloat(el.dataset.parallax || "0.15");
        gsap.to(el, {
          yPercent: -amount * 100,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      // Positions shift once fonts and demos settle.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { dependencies: [introDone] },
  );

  return null;
}
