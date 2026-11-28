"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import type { Resume } from "@/types";
import { useIntro } from "./IntroContext";
import { scrollToSection } from "@/lib/sections";
import { Magnetic } from "./Magnetic";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const BASE = { w: 560, s: 86 };
const PEAK = { w: 800, s: 100 };
const RADIUS = 260;

function SwellWord({ word, className = "" }: { word: string; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className}`}>
      <span className="block whitespace-nowrap">
        {word.split("").map((ch, i) => (
          <span key={i} className="swell-letter hero-letter" data-letter>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

export function Hero({ resume }: { resume: Resume }) {
  const root = useRef<HTMLElement>(null);
  const { introDone } = useIntro();
  const interactive = useRef(false);
  const [first, ...rest] = resume.name.split(" ");

  // Entrance: letters rise out of their mask while their weight fills in.
  useGSAP(
    () => {
      if (!introDone) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const letters = gsap.utils.toArray<HTMLElement>(".hero-letter");
      if (reduce) {
        gsap.set(letters, { yPercent: 0, "--w": BASE.w, "--s": BASE.s });
        gsap.set(".hero-fade", { opacity: 1, y: 0 });
        interactive.current = true;
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power4.out" }, onComplete: () => (interactive.current = true) });
      tl.fromTo(
        letters,
        { yPercent: 110, "--w": 200, "--s": 75 },
        { yPercent: 0, "--w": BASE.w, "--s": BASE.s, duration: 1.2, stagger: 0.045 },
        0.15,
      ).fromTo(".hero-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.7);

      // Scrolling away pulls the two lines of the name apart, like a split edit.
      const exit = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 };
      gsap.to(".hero-line-1", { xPercent: -14, ease: "none", scrollTrigger: exit });
      gsap.to(".hero-line-2", { xPercent: 10, ease: "none", scrollTrigger: exit });
      gsap.to(".hero-dim", { opacity: 0.15, ease: "none", scrollTrigger: exit });
    },
    { scope: root, dependencies: [introDone] },
  );

  // Interaction: letters near the pointer swell in weight and width.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-letter]"));
    const state = letters.map(() => ({ w: BASE.w, s: BASE.s }));
    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!interactive.current) return;
      letters.forEach((letter, i) => {
        let tw = BASE.w;
        let ts = BASE.s;
        if (pointer.active) {
          const r = letter.getBoundingClientRect();
          const d = Math.hypot(r.left + r.width / 2 - pointer.x, r.top + r.height / 2 - pointer.y);
          const k = Math.max(0, 1 - d / RADIUS);
          const e = k * k * (3 - 2 * k); // smoothstep
          tw = BASE.w + (PEAK.w - BASE.w) * e;
          ts = BASE.s + (PEAK.s - BASE.s) * e;
        }
        const st = state[i];
        st.w += (tw - st.w) * 0.14;
        st.s += (ts - st.s) * 0.14;
        letter.style.setProperty("--w", st.w.toFixed(1));
        letter.style.setProperty("--s", st.s.toFixed(2));
      });
    };
    raf = requestAnimationFrame(tick);

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const leave = () => (pointer.active = false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerup", (e) => e.pointerType !== "mouse" && leave());
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const facts = [
    { k: "Studying", v: "B.Tech CSE at MAIT Delhi", sub: "CGPA 9.25, class of 2028" },
    { k: "Problem solving", v: "300+ LeetCode problems", sub: "Arrays, strings, recursion, DP" },
    { k: "Leading", v: "Editorial Head, CSI InnoWave", sub: "Video editing team" },
  ];

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pt-24 sm:px-8">
      <div className="frame-grid pointer-events-none absolute inset-0" data-parallax="0.25" aria-hidden />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center py-10">
        <p className="hero-fade mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted opacity-0 sm:mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-clip-2" aria-hidden />
            {resume.status}
          </span>
          <span>{resume.title}, {resume.location}</span>
        </p>

        <h1
          aria-label={resume.name}
          className="hero-dim font-display text-[clamp(4.25rem,min(23vw,26svh),14.5rem)] leading-[0.86] tracking-[-0.035em] select-none"
        >
          <SwellWord word={first} className="hero-line-1" />
          <SwellWord word={rest.join(" ")} className="hero-line-2 sm:pl-[0.9em]" />
        </h1>

        <div className="mt-8 grid gap-8 sm:mt-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="hero-fade max-w-[30ch] text-balance text-xl leading-snug opacity-0 sm:text-2xl">
            {resume.tagline}
          </p>
          <div className="hero-fade flex flex-wrap gap-3 opacity-0">
            <Magnetic>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("work");
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              See my work
              <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            </Magnetic>
            <Magnetic>
            <a
              href={`mailto:${resume.socialLinks.email}`}
              className="inline-flex h-12 items-center rounded-full border border-line px-6 text-sm font-medium transition-colors hover:border-ink"
            >
              Email me
            </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <dl className="relative mx-auto grid w-full max-w-6xl grid-cols-1 border-t border-line pb-6 sm:grid-cols-3">
        {facts.map((f) => (
          <div key={f.k} className="hero-fade border-line py-4 opacity-0 [&:not(:first-child)]:border-t sm:py-5 sm:px-5 sm:first:pl-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-t-0">
            <dt className="text-xs text-muted">{f.k}</dt>
            <dd className="mt-1 font-medium">{f.v}</dd>
            <dd className="text-sm text-muted">{f.sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
