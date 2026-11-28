"use client";

import { useEffect, useRef } from "react";

const ITEMS = [
  { text: "Design.", color: "var(--clip-1)" },
  { text: "React", color: "var(--clip-4)" },
  { text: "Develop.", color: "var(--clip-2)" },
  { text: "Node.js", color: "var(--clip-4)" },
  { text: "WebSockets", color: "var(--clip-4)" },
  { text: "Deliver.", color: "var(--clip-3)" },
  { text: "MongoDB", color: "var(--clip-4)" },
  { text: "Redis", color: "var(--clip-4)" },
  { text: "Video editing", color: "var(--playhead)" },
];

/**
 * A band of words that drifts on its own and speeds up with scroll velocity.
 * Scrolling up reverses it, like scrubbing footage backwards.
 */
export function Ticker() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = 0;
    let dir = -1;
    let boost = 0;
    let lastY = window.scrollY;
    let raf = 0;

    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      boost = Math.min(18, boost + Math.abs(dy) * 0.08);
    };

    const tick = () => {
      const half = el.scrollWidth / 2;
      x += dir * (0.6 + boost);
      boost *= 0.92;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const row = [...ITEMS, ...ITEMS];

  return (
    <div className="relative overflow-hidden border-y border-line py-5 sm:py-7" aria-hidden>
      <div ref={track} className="flex w-max items-center will-change-transform">
        {[...row, ...row].map((it, i) => (
          <span key={i} className="flex items-center">
            <span className="whitespace-nowrap px-6 font-display text-[clamp(2rem,6vw,4.5rem)] leading-none tracking-[-0.03em] [font-variation-settings:'wght'_600,'wdth'_82] sm:px-10">
              {it.text}
            </span>
            <span className="h-3 w-3 rotate-45 rounded-[2px]" style={{ background: it.color }} />
          </span>
        ))}
      </div>
    </div>
  );
}
