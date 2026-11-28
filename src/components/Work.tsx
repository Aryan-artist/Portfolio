"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "@/types";
import { SectionHeader } from "./SectionHeader";
import { GithubIcon } from "./BrandIcons";
import { VideoTweetPreview } from "./previews/VideoTweetPreview";
import { ChatPreview } from "./previews/ChatPreview";
import { BittreePreview } from "./previews/BittreePreview";
import { PassPreview } from "./previews/PassPreview";
import { Magnetic } from "./Magnetic";

const PREVIEWS = {
  videotweet: VideoTweetPreview,
  chatapp: ChatPreview,
  bittree: BittreePreview,
  passop: PassPreview,
};

const COLORS = ["var(--clip-2)", "var(--clip-4)", "var(--clip-1)", "var(--clip-3)"];

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(false);
  const Preview = PREVIEWS[project.preview];
  const flip = index % 2 === 1;
  const color = COLORS[index % COLORS.length];

  return (
    <article
      id={project.id}
      className="grid scroll-mt-24 grid-cols-1 items-start gap-8 border-t border-line pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-16"
    >
      <div className={`min-w-0 lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <div data-wipe>
          <Preview />
        </div>
      </div>

      <div className={`min-w-0 lg:col-span-5 lg:pt-2 ${flip ? "lg:order-1" : ""}`} data-reveal="stagger">
        <p className="flex items-center gap-2 text-sm text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden />
          {project.kind}
        </p>
        <h3 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-none tracking-[-0.03em] [font-variation-settings:'wght'_680,'wdth'_86]">
          {project.title}
        </h3>
        <p className="mt-5 text-lg leading-relaxed">{project.summary}</p>

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {project.techStack.map((t) => (
            <li key={t} className="rounded-md bg-raised px-2.5 py-1 text-xs text-ink/85">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-6 border-y border-line">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={`${project.id}-details`}
            className="flex w-full items-center justify-between py-4 text-left text-sm font-medium"
          >
            How it&apos;s built
            <Plus className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-45" : ""}`} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={`${project.id}-details`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ul className="space-y-3 pb-5 text-[15px] leading-relaxed text-muted">
                  {project.highlights.map((h) => (
                    <li key={h} className="relative pl-5">
                      <span className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.liveUrl && (
            <Magnetic>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-bg"
            >
              Open live demo
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
            </Magnetic>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-ink"
            >
              <GithubIcon className="h-4 w-4" />
              View source
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className="px-5 py-24 sm:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Work"
          color="var(--clip-2)"
          title="Projects."
          intro="Each preview is a small working model of the real thing. Play the video, trip the rate limiter, chat in a room, build a link page, or save a password."
        />
        <div className="space-y-20 lg:space-y-28">
          {projects.map((p, i) => (
            <ProjectRow key={p.id} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
