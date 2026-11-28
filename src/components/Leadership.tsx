import { ArrowUpRight } from "lucide-react";
import type { Resume } from "@/types";
import { SectionHeader } from "./SectionHeader";
import { LeetcodeCard } from "./LeetcodeCard";

export function Leadership({ resume }: { resume: Resume }) {
  const leetcodeUrl = resume.socialLinks.leetcode || resume.achievements[0]?.url;

  return (
    <section id="leadership" className="px-5 py-24 sm:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader label="Leadership" color="var(--clip-3)" title="Off the keyboard." />

        <div className="grid gap-8 md:grid-cols-[11rem_minmax(0,1fr)]">
          <div aria-hidden />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {resume.leadership.map((l) => (
              <article key={l.organization} data-reveal className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-3xl tracking-tight [font-variation-settings:'wght'_650,'wdth'_88]">
                    {l.organizationUrl ? (
                      <a href={l.organizationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        {l.organization}
                        <ArrowUpRight className="h-5 w-5" aria-hidden />
                      </a>
                    ) : (
                      l.organization
                    )}
                  </h3>
                  <span className="tabular text-sm text-muted">{l.period}</span>
                </div>

                {/* Roles as a two-track timeline: current on top. */}
                <ol className="mt-6 space-y-3" data-reveal="stagger">
                  {l.roles.map((r, i) => (
                    <li
                      key={r.title}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-4 py-3"
                      style={{
                        background: `color-mix(in oklab, var(--clip-3) ${i === 0 ? 16 : 6}%, transparent)`,
                        boxShadow: `inset 3px 0 0 color-mix(in oklab, var(--clip-3) ${i === 0 ? 100 : 40}%, transparent)`,
                      }}
                    >
                      <span className="font-medium">{r.title}</span>
                      <span className="tabular text-sm text-muted">{r.period}</span>
                    </li>
                  ))}
                </ol>

                <ul className="mt-6 space-y-3 leading-relaxed text-muted">
                  {l.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}

            {resume.achievements.map((a) => (
              <LeetcodeCard key={a.title} url={leetcodeUrl} detail={a.detail} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
