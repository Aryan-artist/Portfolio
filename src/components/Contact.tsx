"use client";

import { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, LoaderCircle } from "lucide-react";
import type { SocialLinks } from "@/types";
import { SectionHeader } from "./SectionHeader";
import { GithubIcon, LeetcodeIcon, LinkedinIcon, XIcon } from "./BrandIcons";
import { Magnetic } from "./Magnetic";

type Status = "idle" | "sending" | "sent" | "error";

const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const TEMPLATE = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
const EMAILJS_READY = Boolean(SERVICE && TEMPLATE && KEY);

const field =
  "w-full rounded-xl border border-line bg-bg px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 transition-colors hover:border-muted focus:border-ink focus:outline-none";

export function Contact({ links }: { links: SocialLinks }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);

  const socials = [
    { href: links.github, label: "GitHub", handle: "Aryan-artist", Icon: GithubIcon },
    { href: links.linkedin, label: "LinkedIn", handle: "Aryan Maurya", Icon: LinkedinIcon },
    { href: links.twitter, label: "X", handle: "@aryan80502", Icon: XIcon },
    { href: links.leetcode, label: "LeetCode", handle: "AryanMaurya_", Icon: LeetcodeIcon },
  ].filter((s) => s.href);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current!;
    // Without EmailJS keys, fall back to the visitor's mail app with the message filled in.
    if (!EMAILJS_READY) {
      const d = new FormData(form);
      const body = `${d.get("message")}\n\n${d.get("name")} (${d.get("email")})`;
      window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(String(d.get("title")))}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus("sending");
    try {
      await emailjs.sendForm(SERVICE!, TEMPLATE!, form, KEY!);
      setStatus("sent");
      form.reset();
      window.setTimeout(() => setStatus("idle"), 6000);
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="px-5 pb-16 pt-24 sm:px-8 md:pt-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Contact"
          color="var(--playhead)"
          title="Let's build something."
          intro="Internships, freelance work, a hackathon team, or a trailer for your event. I usually reply within a day or two."
        />

        <div className="grid gap-8 md:grid-cols-[11rem_minmax(0,1fr)]">
          <div aria-hidden />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <p className="text-sm text-muted">Email</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${links.email}`}
                  className="break-all font-display text-[clamp(1.5rem,3.2vw,2.25rem)] leading-tight tracking-tight underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:decoration-playhead [font-variation-settings:'wght'_600,'wdth'_90]"
                >
                  {links.email}
                </a>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs transition-colors hover:border-ink"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-clip-2" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                  <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <ul className="mt-10 divide-y divide-line border-y border-line" data-reveal="stagger">
                {socials.map(({ href, label, handle, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 py-4 transition-colors hover:text-ink"
                    >
                      <Icon className="h-5 w-5 text-muted transition-colors group-hover:text-ink" />
                      <span className="flex-1 font-medium">{label}</span>
                      <span className="text-sm text-muted">{handle}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <form ref={formRef} onSubmit={submit} data-reveal className="rounded-2xl border border-line bg-surface p-5 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-1.5 block text-sm text-muted">
                    Name
                  </label>
                  <input id="c-name" name="name" required autoComplete="name" placeholder="Your name" className={field} />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-1.5 block text-sm text-muted">
                    Email
                  </label>
                  <input
                    id="c-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={field}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label htmlFor="c-subject" className="mb-1.5 block text-sm text-muted">
                  Subject
                </label>
                <input id="c-subject" name="title" required placeholder="Internship, project, collaboration…" className={field} />
              </div>
              <div className="mt-4">
                <label htmlFor="c-message" className="mb-1.5 block text-sm text-muted">
                  Message
                </label>
                <textarea
                  id="c-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="What are you working on?"
                  className={`${field} resize-y`}
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="min-h-5 text-sm" aria-live="polite">
                  <AnimatePresence mode="wait">
                    {status === "sent" && (
                      <motion.p key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-clip-2">
                        Message sent. I&apos;ll reply to your email.
                      </motion.p>
                    )}
                    {status === "error" && (
                      <motion.p key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-clip-3">
                        Message not sent. Check your connection, or email me directly.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <Magnetic>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {status === "sending" && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
                  {status === "sending" ? "Sending message" : "Send message"}
                </button>
                </Magnetic>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
