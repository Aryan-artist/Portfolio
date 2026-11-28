import type { Resume } from "@/types";
import { SectionHeader } from "./SectionHeader";

export function About({ resume }: { resume: Resume }) {
  return (
    <section id="about" className="px-5 py-24 sm:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader label="About" color="var(--clip-1)" title="The whole product, end to end." />

        <div className="grid gap-14 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
          <div aria-hidden />
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
            <div className="space-y-5 text-lg leading-relaxed" data-reveal="stagger">
              {resume.bio.map((p, i) => (
                <p key={i} className={i === 0 ? "" : "text-muted"}>
                  {p}
                </p>
              ))}
            </div>

            <div>
              <h3 className="mb-5 text-sm text-muted">Education</h3>
              <ol className="relative space-y-7 border-l border-line pl-6" data-reveal="stagger">
                {resume.education.map((e, i) => (
                  <li key={e.degree} className="relative">
                    <span
                      className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg ${i === 0 ? "bg-clip-1" : "bg-line"}`}
                      aria-hidden
                    />
                    <p className="tabular text-xs text-muted">{e.period}</p>
                    <p className="mt-1 font-medium">{e.degree}</p>
                    <p className="text-sm text-muted">{e.institution}</p>
                    {e.grade && <p className="mt-1.5 text-sm">{e.grade}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
