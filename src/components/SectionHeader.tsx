"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Section opener. The clip chip on the left matches the section's clip on the
 * desktop timeline. The heading is cut in once, the first time it scrolls into view.
 */
export function SectionHeader({
  label,
  color,
  title,
  intro,
}: {
  label: string;
  color: string;
  title: string;
  intro?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".sh-line", {
        yPercent: 105,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="mb-12 grid gap-5 md:mb-16 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
      <div className="pt-2">
        <span
          className="inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs"
          style={{
            background: `color-mix(in oklab, ${color} 16%, transparent)`,
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} 45%, transparent)`,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
          {label}
        </span>
      </div>
      <div>
        <h2 className="overflow-hidden pb-1 font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.03em] [font-variation-settings:'wght'_620,'wdth'_88]">
          <span className="sh-line block">{title}</span>
        </h2>
        {intro && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">{intro}</p>}
      </div>
    </div>
  );
}
