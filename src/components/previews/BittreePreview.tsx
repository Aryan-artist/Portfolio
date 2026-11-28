"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { PreviewFrame } from "./PreviewFrame";

const THEMES = [
  { id: "midnight", label: "Midnight", bg: "#0f1424", card: "#1c2438", text: "#e8ecf4", accent: "#8a7cf6", onAccent: "#0f1424" },
  { id: "paper", label: "Paper", bg: "#f4f1ea", card: "#ffffff", text: "#1d1b16", accent: "#1d1b16", onAccent: "#f4f1ea" },
  { id: "sunset", label: "Sunset", bg: "linear-gradient(160deg,#ff8a5b,#f2668b 55%,#8a7cf6)", card: "rgba(255,255,255,.18)", text: "#ffffff", accent: "#ffffff", onAccent: "#f2668b" },
  { id: "mint", label: "Mint", bg: "#dff7ef", card: "#ffffff", text: "#0d3b33", accent: "#108f81", onAccent: "#ffffff" },
];

const TAKEN = new Set(["admin", "aryan", "api", "bittree", "test"]);

type Status = "idle" | "checking" | "available" | "taken" | "invalid";

/** Handle availability check, theme switching, and reorderable links with a live phone preview. */
export function BittreePreview() {
  const [handle, setHandle] = useState("aryan.codes");
  const [theme, setTheme] = useState(THEMES[0]);
  const [links, setLinks] = useState(["GitHub", "LeetCode", "Latest trailer"]);
  const [checked, setChecked] = useState<{ handle: string; taken: boolean }>({ handle: "aryan.codes", taken: false });

  const h = handle.toLowerCase();
  const valid = /^[a-z0-9._]{3,20}$/.test(h);
  const status: Status = !h
    ? "idle"
    : !valid
      ? "invalid"
      : checked.handle !== h
        ? "checking"
        : checked.taken
          ? "taken"
          : "available";

  // Simulated GET /api/add?handle= round trip.
  useEffect(() => {
    if (!valid) return;
    const id = window.setTimeout(() => setChecked({ handle: h, taken: TAKEN.has(h) }), 450);
    return () => window.clearTimeout(id);
  }, [h, valid]);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= links.length) return;
    const next = [...links];
    [next[i], next[j]] = [next[j], next[i]];
    setLinks(next);
  };

  const initials = handle.replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase() || "?";

  const statusView = {
    idle: { icon: null, text: "Pick a handle", cls: "text-muted" },
    checking: { icon: <LoaderCircle className="h-3.5 w-3.5 animate-spin" />, text: "Checking…", cls: "text-muted" },
    available: { icon: <CircleCheck className="h-3.5 w-3.5" />, text: "Available", cls: "text-clip-2" },
    taken: { icon: <CircleX className="h-3.5 w-3.5" />, text: "Already taken", cls: "text-clip-3" },
    invalid: { icon: <CircleX className="h-3.5 w-3.5" />, text: "3–20 letters, numbers, . or _", cls: "text-clip-3" },
  }[status];

  return (
    <PreviewFrame url={`bittree-am.vercel.app/${handle || "…"}`} hint="Edit the page" accent="var(--clip-1)">
      <div className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:gap-6 sm:p-5">
        {/* Builder */}
        <div className="min-w-0 space-y-4">
          <div>
            <label htmlFor="bt-handle" className="text-xs text-muted">
              Handle
            </label>
            <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border border-line bg-bg focus-within:border-clip-1">
              <span className="pl-3 font-mono text-xs text-muted">/</span>
              <input
                id="bt-handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value.replace(/\s/g, ""))}
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent py-2 pr-3 font-mono text-xs focus:outline-none"
              />
            </div>
            <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${statusView.cls}`} aria-live="polite">
              {statusView.icon}
              {statusView.text}
            </p>
          </div>

          <fieldset>
            <legend className="text-xs text-muted">Theme</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t)}
                  aria-pressed={theme.id === t.id}
                  className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs transition-colors ${
                    theme.id === t.id ? "border-ink" : "border-line hover:border-muted"
                  }`}
                >
                  <span className="h-5 w-5 rounded-full border border-black/10" style={{ background: t.bg }} aria-hidden />
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <p className="text-xs text-muted">Links (reorder)</p>
            <ul className="mt-1.5 space-y-1.5">
              {links.map((l, i) => (
                <li key={l} className="flex items-center gap-2 rounded-lg border border-line bg-bg py-1 pl-3 pr-1 text-sm">
                  <span className="flex-1 truncate">{l}</span>
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label={`Move ${l} up`}
                    className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-raised hover:text-ink disabled:opacity-30"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === links.length - 1}
                    aria-label={`Move ${l} down`}
                    className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-raised hover:text-ink disabled:opacity-30"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Phone */}
        <div className="mx-auto w-[11.5rem] shrink-0 rounded-[1.9rem] border-[6px] border-[#1a1f2e] bg-[#1a1f2e] shadow-xl">
          <div
            className="flex h-[21rem] flex-col items-center overflow-hidden rounded-[1.45rem] px-3 pt-8 transition-[background] duration-500"
            style={{ background: theme.bg, color: theme.text }}
          >
            <span
              className="grid h-14 w-14 place-items-center rounded-full text-base font-semibold"
              style={{ background: theme.accent, color: theme.onAccent }}
            >
              {initials}
            </span>
            <p className="mt-2 max-w-full truncate text-sm font-semibold">@{handle || "handle"}</p>
            <p className="text-[10px] opacity-70">Full-stack dev, video editor</p>
            <ul className="mt-4 w-full space-y-2">
              {links.map((l) => (
                <li
                  key={l}
                  className="rounded-xl py-2 text-center text-xs font-medium transition-[background] duration-500"
                  style={{ background: theme.card, border: theme.id === "paper" ? "1px solid #1d1b16" : "none" }}
                >
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-auto pb-3 text-[9px] opacity-60">made with bittree</p>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}
