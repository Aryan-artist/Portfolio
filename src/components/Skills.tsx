"use client";

import { useState } from "react";
import type { SkillGroup } from "@/types";
import { SectionHeader } from "./SectionHeader";
import { scrollToSection } from "@/lib/sections";

/** Where each skill shows up in the projects below. Only skills with real usage are listed. */
const USAGE: Record<string, { text: string; project: string }> = {
  TypeScript: { text: "ChatApp, client and WebSocket server", project: "chatapp" },
  JavaScript: { text: "VideoTweet frontend and Express API", project: "videotweet" },
  "React.js": { text: "VideoTweet, ChatApp, Bittree and PassOP", project: "videotweet" },
  "Next.js": { text: "Bittree, App Router with force-dynamic profile routes", project: "bittree" },
  Vite: { text: "ChatApp, VideoTweet and PassOP frontends", project: "chatapp" },
  "Tailwind CSS": { text: "Bittree, VideoTweet and PassOP, all on Tailwind v4", project: "bittree" },
  CSS3: { text: "ChatApp design tokens in plain CSS", project: "chatapp" },
  "Node.js": { text: "ChatApp WebSocket server and VideoTweet API", project: "chatapp" },
  "Express.js": { text: "VideoTweet and PassOP REST APIs", project: "videotweet" },
  WebSockets: { text: "ChatApp, raw ws with per-room broadcasting", project: "chatapp" },
  MongoDB: { text: "VideoTweet feeds, Bittree profiles and PassOP entries", project: "videotweet" },
  Redis: { text: "VideoTweet rate limiting under burst traffic", project: "videotweet" },
  "RESTful APIs": { text: "VideoTweet, Bittree and PassOP APIs", project: "videotweet" },
  Multer: { text: "VideoTweet multi-part video and thumbnail uploads", project: "videotweet" },
  Cloudinary: { text: "VideoTweet media storage", project: "videotweet" },
  bcryptjs: { text: "VideoTweet password hashing", project: "videotweet" },
  Docker: { text: "VideoTweet, containerised frontend and backend with docker-compose", project: "videotweet" },
  Vercel: { text: "VideoTweet frontend deployment", project: "videotweet" },
};

const GROUP_COLORS = ["var(--clip-1)", "var(--clip-4)", "var(--clip-2)", "var(--clip-3)", "var(--playhead)"];

export function Skills({ groups }: { groups: SkillGroup[] }) {
  const [focus, setFocus] = useState<string | null>(null);
  const usage = focus ? USAGE[focus] : null;

  return (
    <section id="skills" className="px-5 py-24 sm:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Skills"
          color="var(--clip-4)"
          title="What I build with."
          intro="Skills with a dot are in the projects below. Hover or focus one to see where, and select it to jump there."
        />

        <div className="grid gap-8 md:grid-cols-[11rem_minmax(0,1fr)]">
          <div aria-hidden />
          <div>
            <dl className="divide-y divide-line border-y border-line" data-reveal="stagger">
              {groups.map((g, gi) => (
                <div key={g.label} className="grid gap-3 py-6 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="flex items-center gap-2 pt-1.5 text-sm text-muted">
                    <span className="h-3 w-1 rounded-full" style={{ background: GROUP_COLORS[gi % GROUP_COLORS.length] }} aria-hidden />
                    {g.label}
                  </dt>
                  <dd className="flex flex-wrap gap-2">
                    {g.items.map((s) => {
                      const used = USAGE[s];
                      const base = "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors";
                      if (!used)
                        return (
                          <span key={s} className={`${base} border-line text-ink/85`}>
                            {s}
                          </span>
                        );
                      const on = focus === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setFocus(s)}
                          onMouseLeave={() => setFocus(null)}
                          onFocus={() => setFocus(s)}
                          onBlur={() => setFocus(null)}
                          onClick={() => scrollToSection(used.project)}
                          aria-describedby="skill-usage"
                          className={`${base} ${on ? "border-ink bg-ink text-bg" : "border-line bg-surface hover:border-muted"}`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: on ? "var(--bg)" : GROUP_COLORS[gi % GROUP_COLORS.length] }}
                            aria-hidden
                          />
                          {s}
                        </button>
                      );
                    })}
                  </dd>
                </div>
              ))}
            </dl>
            <p id="skill-usage" className="mt-5 min-h-6 text-sm" aria-live="polite">
              {usage ? (
                <>
                  <span className="font-medium">{focus}</span>
                  <span className="text-muted">: {usage.text}</span>
                </>
              ) : (
                null
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
