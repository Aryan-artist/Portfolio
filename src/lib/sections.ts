export const SECTIONS = [
  { id: "top", label: "Intro", color: "var(--muted)" },
  { id: "about", label: "About", color: "var(--clip-1)" },
  { id: "skills", label: "Skills", color: "var(--clip-4)" },
  { id: "work", label: "Work", color: "var(--clip-2)" },
  { id: "leadership", label: "Leadership", color: "var(--clip-3)" },
  { id: "contact", label: "Contact", color: "var(--playhead)" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const NAV_SECTIONS = SECTIONS.filter((s) => s.id !== "top");

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (id === "top") window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", id === "top" ? " " : `#${id}`);
}
