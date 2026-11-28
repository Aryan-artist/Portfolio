"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { LeetcodeIcon } from "./BrandIcons";

const COLS = 25;
const TOTAL = 300;

/**
 * One cell per problem. Cells are visible by default (SSR / no-JS safe).
 * On mount they're "armed" (hidden), then pop in when the card enters view,
 * and a green wave keeps rippling diagonally across the grid.
 */
export function LeetcodeCard({ url, detail }: { url?: string; detail: string }) {
  const ref = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const card = ref.current;
    const grid = gridRef.current;
    const num = numRef.current;
    if (!card || !grid || !num) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    grid.setAttribute("data-armed", "");
    let tween: gsap.core.Tween | undefined;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        grid.setAttribute("data-in", "");
        const counter = { v: 0 };
        tween = gsap.to(counter, {
          v: TOTAL,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => (num.textContent = `${Math.round(counter.v)}+`),
        });
      },
      { threshold: 0.25 },
    );
    io.observe(card);

    return () => {
      io.disconnect();
      tween?.kill();
      grid.removeAttribute("data-armed");
      grid.removeAttribute("data-in");
      num.textContent = `${TOTAL}+`;
    };
  }, []);

  const Tag = url ? "a" : "div";

  return (
    <Tag
      ref={ref as React.Ref<HTMLAnchorElement & HTMLDivElement>}
      {...(url ? { href: url, target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-leet sm:p-8"
    >
      <div className="flex items-center justify-between">
        <LeetcodeIcon className="h-6 w-6 text-leet" />
        {url && (
          <ArrowUpRight
            className="h-5 w-5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        )}
      </div>
      <div ref={gridRef} className="lc-grid mt-8 grid grid-cols-[repeat(25,minmax(0,1fr))] gap-[3px]" aria-hidden>
        {Array.from({ length: TOTAL }).map((_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          return (
            <span
              key={i}
              className="lc-cell aspect-square rounded-[2px] transition-[scale] duration-300 group-hover:scale-90"
              style={
                {
                  "--i": i,
                  "--d": ((col + row) * 0.06).toFixed(2),
                  "--o": (0.35 + (((i * 37) % 11) / 10) * 0.45).toFixed(2),
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
      <div className="mt-8">
        <p
          ref={numRef}
          className="tabular font-display text-[5rem] leading-none tracking-[-0.04em] [font-variation-settings:'wght'_700,'wdth'_80]"
        >
          300+
        </p>
        <p className="mt-3 font-medium">Problems solved on LeetCode</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p>
      </div>
    </Tag>
  );
}