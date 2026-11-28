import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Skills } from "@/components/Skills";
import { Work } from "@/components/Work";
import { Leadership } from "@/components/Leadership";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { TimelineScrubber } from "@/components/TimelineScrubber";
import { Ticker } from "@/components/Ticker";
import { ScrollFX } from "@/components/ScrollFX";

import resumeData from "@/data/resume.json";
import projectsData from "@/data/projects.json";
import type { Project, Resume } from "@/types";

export default function Home() {
  const resume = resumeData as Resume;
  const projects = projectsData as Project[];

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero resume={resume} />
        <Ticker />
        <About resume={resume} />
        <Skills groups={resume.skillGroups} />
        <Work projects={projects} />
        <Leadership resume={resume} />
        <Contact links={resume.socialLinks} />
      </main>
      <Footer />
      <TimelineScrubber />
      <ScrollFX />
    </>
  );
}
