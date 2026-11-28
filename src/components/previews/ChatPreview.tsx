"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, Send, Users } from "lucide-react";
import { PreviewFrame } from "./PreviewFrame";

type NewMsg = { kind: "system"; text: string } | { kind: "chat"; user: string; text: string };
type Msg = NewMsg & { id: number };

const PALETTE = ["#8a7cf6", "#2ec4b2", "#f2668b", "#5b98f8", "#ffb020", "#7ed957", "#ff8a5b", "#c77dff", "#4dd4ff", "#ff6bd6", "#a3e635", "#f97316"];

/** Deterministic colour per user: curated palette first, then Golden Angle HSL. */
function colorFor(name: string, order: string[]) {
  const i = order.indexOf(name);
  if (i > -1 && i < PALETTE.length) return PALETTE[i];
  const n = i > -1 ? i : [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `hsl(${(n * 137.508) % 360} 70% 62%)`;
}

function roomCode() {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

const SCRIPT: Array<NewMsg & { delay: number }> = [
  { kind: "system", text: "User joined the room", delay: 500 },
  { kind: "chat", user: "a", text: "anyone here?", delay: 900 },
  { kind: "system", text: "User joined the room", delay: 900 },
  { kind: "chat", user: "b", text: "yep, just joined with the code", delay: 1000 },
  { kind: "chat", user: "a", text: "messages are showing up instantly", delay: 1200 },
];

const REPLIES = ["got it", "that was instant", "only people with the code can see this", "nice, works on my phone too"];

export function ChatPreview() {
  const [code, setCode] = useState("K7Q2ZP");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [order, setOrder] = useState<string[]>(["a", "b", "you"]);
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const timers = useRef<number[]>([]);
  const started = useRef(false);

  const push = (m: NewMsg) => setMsgs((list) => [...list.slice(-40), { ...m, id: ++idRef.current }]);

  const play = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    let at = 0;
    SCRIPT.forEach(({ delay, ...m }) => {
      at += delay;
      timers.current.push(window.setTimeout(() => push(m), at));
    });
  };

  // Start the scripted conversation when the preview scrolls into view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          play();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    const t = timers.current;
    return () => {
      io.disconnect();
      t.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    push({ kind: "chat", user: "you", text });
    setDraft("");
    const replier = Math.random() > 0.5 ? "a" : "b";
    timers.current.push(
      window.setTimeout(() => push({ kind: "chat", user: replier, text: REPLIES[Math.floor(Math.random() * REPLIES.length)] }), 900),
    );
  };

  const newRoom = () => {
    setCode(roomCode());
    setMsgs([]);
    setOrder(["a", "b", "you"].sort(() => Math.random() - 0.5));
    push({ kind: "system", text: "You created a new room" });
    play();
  };

  return (
    <div ref={rootRef}>
      <PreviewFrame url={`chat-app-v1-am.vercel.app/room/${code}`} hint="Type a message" accent="var(--clip-4)">
        <div className="flex h-[22rem] flex-col bg-[#0b0f1a] font-mono text-[#e8ecf4] sm:h-[24rem]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
            <div className="flex items-center gap-3 text-xs">
              <span className="text-[#8f99b0]">Room</span>
              <span className="tabular rounded bg-white/10 px-2 py-0.5 tracking-[0.2em] text-[#ffb020]">{code}</span>
              <span className="hidden items-center gap-1 text-[#8f99b0] sm:flex">
                <Users className="h-3.5 w-3.5" aria-hidden /> 3 online
              </span>
            </div>
            <button
              type="button"
              onClick={newRoom}
              className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-[#e8ecf4] transition-colors hover:bg-white/10"
            >
              <RefreshCw className="h-3 w-3" aria-hidden /> New room
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3 text-[13px]" aria-live="polite">
            {msgs.map((m) =>
              m.kind === "system" ? (
                <p key={m.id} className="text-center text-[11px] text-[#8f99b0]">
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className={`flex ${m.user === "you" ? "justify-end" : ""}`}>
                  <div
                    className="max-w-[80%] rounded-lg px-3 py-1.5"
                    style={{
                      background: `color-mix(in oklab, ${colorFor(m.user, order)} 18%, transparent)`,
                      boxShadow: `inset 2px 0 0 ${colorFor(m.user, order)}`,
                    }}
                  >
                    <span className="break-words">{m.text}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3">
            <label htmlFor="chat-demo-input" className="sr-only">
              Message
            </label>
            <input
              id="chat-demo-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={140}
              placeholder="Say something to the room"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-[13px] text-[#e8ecf4] placeholder:text-[#8f99b0] focus:border-[#5b98f8] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="grid h-9 w-9 place-items-center rounded-md bg-[#5b98f8] text-[#0b0f1a] transition-transform active:scale-95"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
      </PreviewFrame>
    </div>
  );
}
