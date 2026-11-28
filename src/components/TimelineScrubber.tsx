"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SECTIONS } from "@/lib/sections";
import { useIntro } from "./IntroContext";

interface Clip {
  id: string;
  label: string;
  color: string;
  start: number; // 0..1 of scroll range
  end: number;
}

const FPS = 24;
const RUNTIME = 90; // seconds the full page "plays" for on the timecode

function timecode(p: number) {
  const frames = Math.round(p * RUNTIME * FPS);
  const f = frames % FPS;
  const s = Math.floor(frames / FPS) % 60;
  const m = Math.floor(frames / FPS / 60);
  return [m, s, f].map((n) => String(n).padStart(2, "0")).join(":");
}

/**
 * Desktop navigation styled as an editor's timeline. Each section is a clip
 * sized by how much scrolling it takes; the playhead follows the page and can
 * be dragged (or moved with arrow keys) to scrub through it.
 */
export function TimelineScrubber() {
  const { introDone } = useIntro();
  const trackRef = useRef<HTMLDivElement>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [p, setP] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const measure = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const line = window.innerHeight * 0.35;
    const starts = SECTIONS.map((s) => {
      const el = document.getElementById(s.id);
      if (!el) return 0;
      const top = el.getBoundingClientRect().top + window.scrollY;
      return Math.min(1, Math.max(0, (top - line) / max));
    });
    starts[0] = 0;
    setClips(
      SECTIONS.map((s, i) => ({
        id: s.id,
        label: s.label,
        color: s.color,
        start: starts[i],
        end: i === SECTIONS.length - 1 ? 1 : starts[i + 1],
      })),
    );
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      // Stay out of the way of the hero; appear once the visitor starts scrolling.
      setPastHero(window.scrollY > window.innerHeight * 0.4);
    };
    // Measure after layout settles (fonts, previews).
    const raf = requestAnimationFrame(() => {
      measure();
      onScroll();
    });
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [measure]);

  const seek = (ratio: number, smooth = false) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.min(1, Math.max(0, ratio)) * max, behavior: smooth ? "smooth" : "instant" });
  };

  const ratioFromEvent = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDragging(true);
    seek(ratioFromEvent(e.clientX));
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const ratio = ratioFromEvent(e.clientX);
    setHover(ratio);
    if (dragging) seek(ratio);
  };
  const onPointerUp = () => setDragging(false);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.03;
    if (e.key === "ArrowRight") seek(p + step, true);
    else if (e.key === "ArrowLeft") seek(p - step, true);
    else if (e.key === "Home") seek(0, true);
    else if (e.key === "End") seek(1, true);
    else return;
    e.preventDefault();
  };

  const shown = introDone && (pastHero || dragging);
  const current = clips.find((c) => p >= c.start && p <= c.end) ?? clips[0];
  const hovered = hover !== null ? clips.find((c) => hover >= c.start && hover <= c.end) : undefined;

  return (
    <motion.div
      initial={{ y: 120, opacity: 0 }}
      animate={shown ? { y: 0, opacity: 1 } : { y: 120, opacity: 0 }}
      inert={!shown}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-5 left-1/2 z-40 hidden w-[min(760px,calc(100vw-4rem))] -translate-x-1/2 lg:block"
    >
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface/85 px-4 py-2.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.45)] backdrop-blur-xl">
        <div className="flex w-28 shrink-0 items-center gap-2 text-sm">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: current?.color }} aria-hidden />
          <span className="truncate">{current?.label ?? "Intro"}</span>
        </div>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Page timeline. Drag or use arrow keys to scrub through the page."
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p * 100)}
          aria-valuetext={`${current?.label ?? "Intro"}, ${Math.round(p * 100)}%`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => !dragging && setHover(null)}
          onKeyDown={onKeyDown}
          className={`relative h-9 flex-1 touch-none select-none rounded-lg focus-visible:outline-offset-4 ${dragging ? "cursor-grabbing" : "cursor-pointer"}`}
        >
          {/* Ruler ticks */}
          <div
            className="absolute inset-x-0 top-0 h-2 opacity-60"
            style={{
              backgroundImage: "linear-gradient(to right, var(--line) 1px, transparent 1px)",
              backgroundSize: "2.5% 100%",
            }}
            aria-hidden
          />
          {/* Clips */}
          <div className="absolute inset-x-0 bottom-0 top-3" aria-hidden>
            {clips.map((c) => {
              const isCurrent = current?.id === c.id;
              const isHover = hovered?.id === c.id;
              return (
                <div
                  key={c.id}
                  className="absolute inset-y-0 overflow-hidden rounded-[5px] px-1.5 transition-[filter,opacity] duration-200"
                  style={{
                    left: `calc(${c.start * 100}% + 1px)`,
                    width: `calc(${(c.end - c.start) * 100}% - 2px)`,
                    background: `color-mix(in oklab, ${c.color} ${isCurrent ? 42 : isHover ? 32 : 20}%, var(--raised))`,
                    boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${c.color} 55%, transparent)`,
                  }}
                >
                  <span className="block truncate pt-[3px] text-[11px] leading-4 text-ink/90">{c.label}</span>
                </div>
              );
            })}
          </div>
          {/* Hover ghost */}
          {hover !== null && !dragging && (
            <div className="pointer-events-none absolute -top-1 bottom-0 w-px bg-muted/60" style={{ left: `${hover * 100}%` }} aria-hidden />
          )}
          {/* Playhead */}
          <div className="pointer-events-none absolute -top-1.5 -bottom-1 w-0.5 bg-playhead" style={{ left: `${p * 100}%` }} aria-hidden>
            <span className="absolute -top-0.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-playhead" />
          </div>
        </div>

        <span className="tabular w-[4.5rem] shrink-0 text-right font-mono text-xs text-playhead-ink">{timecode(p)}</span>
      </div>
    </motion.div>
  );
}
