"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_SECTIONS, scrollToSection } from "@/lib/sections";
import { useActiveSection } from "@/lib/useActiveSection";
import { useIntro } from "./IntroContext";

export function Navbar() {
  const active = useActiveSection();
  const { introDone } = useIntro();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [settled, setSettled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Hide while reading downward, return as soon as the visitor scrolls up.
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // Let the menu close before scrolling so the overflow lock is released.
    window.setTimeout(() => scrollToSection(id), open ? 220 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: introDone && (!hidden || open) ? 0 : -80 }}
        transition={{ duration: settled ? 0.4 : 0.7, delay: settled ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => introDone && setSettled(true)}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled || open ? "border-b border-line bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="px-5 sm:px-8">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between" aria-label="Main">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              go("top");
            }}
            className="group flex items-center gap-2.5 font-display text-lg tracking-tight [font-variation-settings:'wght'_650,'wdth'_90]"
          >
            <span className="relative grid h-2.5 w-2.5 place-items-center" aria-hidden>
              <span className="absolute h-full w-full animate-ping rounded-full bg-clip-3 opacity-60" />
              <span className="h-2.5 w-2.5 rounded-full bg-clip-3" />
            </span>
            Aryan Maurya
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <ul className="mr-2 hidden items-center gap-1 md:flex">
              {NAV_SECTIONS.map((s) => {
                const isActive = active === s.id;
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(s.id);
                      }}
                      aria-current={isActive ? "true" : undefined}
                      className={`relative inline-flex items-center rounded-full px-3.5 py-2 text-sm transition-colors ${
                        isActive ? "text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 z-0 rounded-full bg-raised"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        {isActive && <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} aria-hidden />}
                        {s.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
        </div>
        {/* Scroll progress (mobile / tablet; desktop has the timeline) */}
        <div className="absolute inset-x-0 bottom-[-1px] h-0.5 lg:hidden" aria-hidden>
          <div ref={progressRef} className="h-full origin-left scale-x-0 bg-playhead" />
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-bg px-6 pb-10 pt-24 md:hidden"
          >
            <ul className="flex flex-1 flex-col justify-center gap-2">
              {NAV_SECTIONS.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(s.id);
                    }}
                    className="flex items-center gap-4 py-2 font-display text-5xl tracking-tight [font-variation-settings:'wght'_620,'wdth'_85]"
                  >
                    <span className="h-3 w-3 rounded-full" style={{ background: s.color }} aria-hidden />
                    {s.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <p className="text-sm text-muted">aryanmaur45@gmail.com</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
