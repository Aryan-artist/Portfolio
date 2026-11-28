# Aryan Maurya — Portfolio

Personal portfolio built with Next.js 16, React 19, Tailwind CSS v4, GSAP and Framer Motion.

## What's in it

- **Entry sequence** — "Design. Develop. Deliver." rises through a mask while a three-clip editor timeline fills and a playhead runs across it, then the screen lifts away on a curved edge. Click or press any key to skip. Skipped automatically for `prefers-reduced-motion`.
- **Hero** — the name is set in Bricolage Grotesque (variable weight + width). Letters swell toward the pointer (or finger on touch).
- **Timeline navigation (desktop)** — a fixed editor-style timeline at the bottom: each section is a clip, the playhead follows scroll, and you can drag it or use arrow keys to scrub the page.
- **Live project previews** instead of screenshots:
  - VideoTweet: play the video card, like the post, and spam the request button to trip the rate limiter (429).
  - ChatApp: scripted room conversation, type your own messages, generate a new 6-character room code.
  - Bittree: live handle availability check, 4 themes, reorderable links with a phone preview.
- **Skills** — skills used in the projects are linked: hover shows where they were used, click jumps to the project.
- Light/dark theme, mobile menu, keyboard focus states, skip link, reduced-motion support.

## Editing content

All content lives in two files:

- `src/data/resume.json` — name, tagline, bio, skills, leadership, education, social links.
- `src/data/projects.json` — projects, tech stack, highlights, live/GitHub links.

Empty strings hide things: e.g. a project without `liveUrl` shows only "View source"; set `socialLinks.leetcode` to show the LeetCode link and make the 300+ card clickable.

## Contact form

The form sends through EmailJS when these env vars are set (copy `.env.example` to `.env.local`, and add them in Vercel → Settings → Environment Variables):

```
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

Template fields used: `name`, `email`, `title`, `message`. Without the keys, the form opens the visitor's mail app with the message pre-filled.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

Fonts are self-hosted from npm (`geist`, `@fontsource-variable/bricolage-grotesque`), so there are no Google Fonts requests at build or runtime.

`/about` and `/contact` permanently redirect to their sections on the home page.
