"use client";

import { useEffect, useRef } from "react";

/**
 * Blend blob cursor: one white circle with mix-blend-mode: difference, so it inverts whatever is under it.
 * It trails the pointer slightly and stretches in the direction of movement.
 * States (data-state on the root, styled in globals.css):
 *   default  small blob
 *   link     blob swells               (a, button, [role=button], label, select…)
 *   out      swells + ↗ cut-out        (links opening a new tab)
 *   big      large blob over headings  (h1, h2, [data-cursor="big"])
 *   text     thin caret                (input, textarea, contenteditable)
 *   label    solid accent pill with data-cursor-text (any [data-cursor="label"] area)
 * Optional data-cursor-color tints the label pill. data-cursor="none" keeps the default look.
 * Switches on at the first real mouse movement, so touch-only devices keep their native behaviour.
 */

const TEXT =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
const LINK =
  'a[href], button, [role="button"], label, select, summary, [data-cursor="link"], input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], input[type="range"]';
const BIG = 'h1, h2, [data-cursor="big"]';

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const posEl = posRef.current!;
    const blob = blobRef.current!;
    const label = labelRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mouse = { x: -200, y: -200 };
    const pos = { x: -200, y: -200 };
    let seen = false;
    let raf = 0;
    let lastTarget: Element | null = null;

    const setState = (state: string) => {
      if (root.dataset.state !== state) root.dataset.state = state;
    };

    const resolve = (el: Element | null) => {
      if (!el || el === lastTarget) return;
      lastTarget = el;

      const tint = el.closest<HTMLElement>("[data-cursor-color]")?.dataset.cursorColor;
      root.style.setProperty("--cc", tint || "var(--playhead)");

      if (el.closest('[data-cursor="none"]')) return setState("default");
      if (el.closest(TEXT)) return setState("text");

      const link = el.closest(LINK);
      if (link) {
        const disabled = (link as HTMLButtonElement).disabled || link.getAttribute("aria-disabled") === "true";
        if (disabled) return setState("default");
        return setState(link.getAttribute("target") === "_blank" ? "out" : "link");
      }

      const area = el.closest<HTMLElement>('[data-cursor="label"]');
      if (area) {
        label.textContent = area.dataset.cursorText || "View";
        return setState("label");
      }

      if (el.closest(BIG)) return setState("big");
      setState("default");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!seen) {
        seen = true;
        pos.x = mouse.x;
        pos.y = mouse.y;
        document.documentElement.classList.add("has-custom-cursor");
        root.classList.add("is-visible");
      }
      resolve(e.target as Element);
    };

    // Content can move under a still pointer (scroll, layout changes).
    const onScroll = () => {
      if (!seen) return;
      lastTarget = null;
      resolve(document.elementFromPoint(mouse.x, mouse.y));
    };

    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");
    const onLeave = () => root.classList.remove("is-visible");
    const onEnter = () => seen && root.classList.add("is-visible");

    let sx = 1;
    let sy = 1;
    let angle = 0;
    const tick = () => {
      const k = reduced ? 1 : 0.18;
      const dx = mouse.x - pos.x;
      const dy = mouse.y - pos.y;
      pos.x += dx * k;
      pos.y += dy * k;
      posEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

      // Stretch along the direction of travel, squash across it.
      if (!reduced) {
        const speed = Math.min(Math.hypot(dx, dy) / 140, 0.45);
        const tx = 1 + speed;
        const ty = 1 - speed * 0.5;
        sx += (tx - sx) * 0.25;
        sy += (ty - sy) * 0.25;
        if (speed > 0.02) angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        blob.style.setProperty("--squash", `rotate(${angle}deg) scale(${sx}, ${sy}) rotate(${-angle}deg)`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" data-state="default" aria-hidden>
      <div ref={posRef} className="cursor-pos">
        <div ref={blobRef} className="cursor-blob">
          <span ref={labelRef} className="cursor-label" />
          <svg
            className="cursor-arrow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </div>
      </div>
    </div>
  );
}