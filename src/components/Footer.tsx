"use client";

import { scrollToSection } from "@/lib/sections";

export function Footer() {
  return (
    <footer className="px-5 pb-10 sm:px-8 lg:pb-32">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm text-muted">
        <p>Designed and built by Aryan Maurya, {new Date().getFullYear()}.</p>
        <button type="button" onClick={() => scrollToSection("top")} className="transition-colors hover:text-ink">
          Back to top
        </button>
      </div>
    </footer>
  );
}
