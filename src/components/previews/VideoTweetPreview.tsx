"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Pause, Play, Repeat2 } from "lucide-react";
import { PreviewFrame } from "./PreviewFrame";

const LIMIT = 5;
const WINDOW_S = 10;
const VIDEO_LEN = 42; // seconds

type LogLine = { id: number; ok: boolean; text: string };

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/** A playable video card, a likeable post, and a request console that trips a rate limiter. */
export function VideoTweetPreview() {
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(11);
  const [liked, setLiked] = useState(false);
  const [hits, setHits] = useState<number[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const logRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setT((v) => (v + 0.25 >= VIDEO_LEN ? 0 : v + 0.25)), 250);
    return () => window.clearInterval(id);
  }, [playing]);

  // Clock for the rate-limit window countdown.
  useEffect(() => {
    if (hits.length === 0) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [hits.length]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);

  const live = hits.filter((h) => now - h < WINDOW_S * 1000);
  const remaining = Math.max(0, LIMIT - live.length);
  const retryIn = live.length >= LIMIT ? Math.ceil((live[0] + WINDOW_S * 1000 - now) / 1000) : 0;

  const request = () => {
    const ts = Date.now();
    setNow(ts);
    const inWindow = hits.filter((h) => ts - h < WINDOW_S * 1000);
    const id = ++idRef.current;
    if (inWindow.length >= LIMIT) {
      const wait = Math.ceil((inWindow[0] + WINDOW_S * 1000 - ts) / 1000);
      setLog((l) => [...l.slice(-30), { id, ok: false, text: `429 Too Many Requests, retry in ${wait}s` }]);
      setHits(inWindow);
    } else {
      setLog((l) => [...l.slice(-30), { id, ok: true, text: `200 OK, ${LIMIT - inWindow.length - 1} left in window` }]);
      setHits([...inWindow, ts]);
    }
  };

  return (
    <PreviewFrame url="video-tweet.vercel.app" hint="Try it" accent="var(--clip-2)">
      <div className="grid gap-3 p-3 sm:grid-cols-[1.25fr_1fr] sm:p-4">
        {/* Video card */}
        <div className="overflow-hidden rounded-xl border border-line bg-bg">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause video" : "Play video"}
            className="group relative block aspect-video w-full overflow-hidden"
            style={{
              background:
                "radial-gradient(120% 90% at 20% 10%, color-mix(in oklab, var(--clip-2) 70%, #000) 0%, transparent 60%), radial-gradient(90% 90% at 90% 100%, color-mix(in oklab, var(--clip-1) 70%, #000) 0%, transparent 60%), #0b0f1a",
            }}
          >
            {/* faux waveform frames */}
            <div className="absolute inset-x-6 bottom-8 top-6 flex items-center gap-[3px] opacity-40" aria-hidden>
              {Array.from({ length: 36 }).map((_, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-full bg-white"
                  style={{
                    height: `${(20 + Math.abs(Math.sin(i * 1.7 + t * (playing ? 2 : 0))) * 60).toFixed(2)}%`,
                    transition: "height 0.25s linear",
                  }}
                />
              ))}
            </div>
            <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#0b0f1a] transition-transform group-hover:scale-110">
              {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
            </span>
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">
              {fmt(t)} / {fmt(VIDEO_LEN)}
            </span>
            <span className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <span className="block h-full bg-[var(--clip-3)]" style={{ width: `${(t / VIDEO_LEN) * 100}%` }} />
            </span>
          </button>
          <div className="flex gap-3 p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clip-2 text-xs font-semibold text-[#0b0f1a]">
              AM
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">Building a Redis rate limiter in Express</p>
              <p className="text-xs text-muted">Aryan, 1.2K views</p>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          {/* Post */}
          <div className="rounded-xl border border-line bg-bg p-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">Aryan</span>
              <span className="text-xs text-muted">@aryan · 2h</span>
            </div>
            <p className="mt-1.5 text-sm leading-snug">Shipped Redis rate limiting today. Burst traffic, meet 429.</p>
            <div className="mt-3 flex items-center gap-5 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden /> 8
              </span>
              <span className="flex items-center gap-1.5">
                <Repeat2 className="h-3.5 w-3.5" aria-hidden /> 3
              </span>
              <button
                type="button"
                onClick={() => setLiked((v) => !v)}
                aria-pressed={liked}
                className={`flex items-center gap-1.5 transition-colors ${liked ? "text-clip-3" : "hover:text-ink"}`}
              >
                <Heart className={`h-3.5 w-3.5 transition-transform ${liked ? "scale-125 fill-current" : ""}`} aria-hidden />
                {liked ? 25 : 24}
                <span className="sr-only">{liked ? "Unlike" : "Like"}</span>
              </button>
            </div>
          </div>

          {/* Rate limiter console */}
          <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-line bg-[#0b0f1a] p-3 text-[#e8ecf4]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[#8f99b0]">GET /api/v1/tweets</span>
              <span className="font-mono text-[11px] text-[#8f99b0]">
                {retryIn > 0 ? `locked ${retryIn}s` : `${remaining}/${LIMIT}`}
              </span>
            </div>
            <div ref={logRef} className="my-2 h-20 overflow-y-auto font-mono text-[11px] leading-5" aria-live="polite">
              {log.length === 0 && <p className="text-[#8f99b0]">Send requests faster than 5 per 10s to trip the limiter.</p>}
              {log.map((l) => (
                <p key={l.id} className={l.ok ? "text-[#2ec4b2]" : "text-[#f2668b]"}>
                  {l.text}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={request}
              className="h-9 rounded-lg bg-[#e8ecf4] text-sm font-medium text-[#0b0f1a] transition-transform active:scale-[0.98]"
            >
              Send request
            </button>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}
