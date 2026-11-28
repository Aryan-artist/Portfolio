"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useIntro } from "./IntroContext";

const WORDS = [
  { text: "Design.", color: "var(--clip-1)" },
  { text: "Develop.", color: "var(--clip-2)" },
  { text: "Deliver.", color: "var(--clip-3)" },
];

const FPS = 24;

function toTimecode(seconds: number) {
  const totalFrames = Math.floor(seconds * FPS);
  const f = totalFrames % FPS;
  const s = Math.floor(totalFrames / FPS) % 60;
  const m = Math.floor(totalFrames / FPS / 60);
  return [m, s, f].map((n) => String(n).padStart(2, "0")).join(":");
}

/**
 * Entry sequence. Each word rises through a mask while a three-clip timeline
 * fills underneath and an amber playhead runs across it. When the playhead
 * reaches the end, the whole screen lifts away on a curved edge.
 * Click, tap or press any key to skip. Reduced-motion users skip it entirely.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [done, setDone] = useState(false);
  const { setIntroDone } = useIntro();

  useEffect(() => {
    document.documentElement.style.overflow = done ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [done]);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        setIntroDone(true);
        setDone(true);
        return;
      }

      const tc = root.current!.querySelector<HTMLElement>("[data-timecode]")!;
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => setDone(true),
      });
      tlRef.current = tl;

      tl.set(".pl-word", { yPercent: 110, visibility: "visible" })
        .from(".pl-chrome", { opacity: 0, duration: 0.4, ease: "none" })
        .from(".pl-track", { scaleX: 0, transformOrigin: "left", duration: 0.5, ease: "power2.inOut" }, "<");

      const wordsStart = tl.duration();
      WORDS.forEach((_, i) => {
        tl.to(`.pl-word-${i}`, { yPercent: 0, duration: 0.42 }, i === 0 ? wordsStart : "-=0.12")
          .fromTo(`.pl-clip-${i}`, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "none" }, "<")
          .to(`.pl-word-${i}`, { yPercent: i === WORDS.length - 1 ? 0 : -110, duration: 0.32, ease: "power3.in" }, "+=0.2");
      });
      const wordsEnd = tl.duration();

      // Playhead + timecode run across the words section.
      const head = { p: 0 };
      tl.to(
        head,
        {
          p: 1,
          duration: wordsEnd - wordsStart,
          ease: "none",
          onUpdate: () => {
            gsap.set(".pl-head", { left: `${head.p * 100}%` });
            tc.textContent = toTimecode(head.p * 2.5);
          },
        },
        wordsStart,
      );

      // Lift: chrome fades, panel rises on a curved edge that flattens out.
      tl.to(".pl-chrome, .pl-wordline", { opacity: 0, y: -24, duration: 0.35, ease: "power2.in" }, "+=0.15")
        .add(() => setIntroDone(true))
        .to(root.current, { yPercent: -100, duration: 0.95, ease: "power4.inOut" }, "<")
        .to(".pl-curve", { attr: { d: "M0 0 L100 0 Q50 0 0 0 Z" }, duration: 0.95, ease: "power4.inOut" }, "<");

      const skip = () => {
        if (tl.progress() < 0.8) tl.progress(0.8);
      };
      window.addEventListener("keydown", skip, { once: true });
      root.current!.addEventListener("pointerdown", skip, { once: true });
      return () => window.removeEventListener("keydown", skip);
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      role="presentation"
      className="fixed inset-0 z-[100] cursor-pointer bg-[#0a0e18] text-[#e8ecf4]"
    >
      {/* Words */}
      <div className="pl-wordline absolute inset-x-0 top-1/2 -translate-y-1/2 px-6">
        <div className="relative mx-auto h-[1.15em] max-w-5xl overflow-hidden font-display text-[clamp(3rem,13vw,10rem)] leading-none tracking-[-0.03em] [font-variation-settings:'wght'_700,'wdth'_88]">
          {WORDS.map((w, i) => (
            <span key={w.text} className={`pl-word pl-word-${i} invisible absolute inset-0 flex items-end`}>
              {w.text}
            </span>
          ))}
        </div>
      </div>

      {/* Timeline chrome */}
      <div className="pl-chrome absolute inset-x-0 bottom-0 px-6 pb-8 sm:pb-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-3 flex items-end justify-between font-mono text-xs text-[#8f99b0]">
            <span>Aryan Maurya</span>
            <span data-timecode className="tabular text-[#ffb020]">
              00:00:00
            </span>
          </div>
          <div className="pl-track relative grid h-7 grid-cols-3 gap-1 rounded-md bg-[#141b2c] p-1">
            {WORDS.map((w, i) => (
              <div key={w.text} className="relative overflow-hidden rounded-[3px] bg-[#1b2438]">
                <div
                  className={`pl-clip-${i} absolute inset-0 origin-left scale-x-0`}
                  style={{ background: w.color, opacity: 0.85 }}
                />
                <span className="absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#0a0e18]/80 mix-blend-normal">
                  {w.text.replace(".", "").toLowerCase()}
                </span>
              </div>
            ))}
            <div className="pl-head pointer-events-none absolute -top-2 bottom-[-6px] left-0 w-0.5 bg-[#ffb020]">
              <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#ffb020]" />
            </div>
          </div>
          <p className="mt-4 text-right text-xs text-[#8f99b0]/80">Press any key to skip</p>
        </div>
      </div>

      {/* Curved bottom edge — flattens as the panel lifts */}
      <svg
        className="pointer-events-none absolute left-0 top-full h-[14vh] w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path className="pl-curve" d="M0 0 L100 0 Q50 100 0 0 Z" fill="#0a0e18" />
      </svg>
    </div>
  );
}
