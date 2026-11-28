import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { IntroProvider } from "@/components/IntroContext";
import { Preloader } from "@/components/Preloader";
import { CustomCursor } from "@/components/CustomCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aryan Maurya | Full Stack Developer",
  description:
    "Aryan Maurya — B.Tech CSE student at MAIT Delhi building full-stack web apps with React, Next.js, Node.js, WebSockets, MongoDB and Redis.",
  keywords: [
    "Aryan Maurya",
    "Full Stack Developer",
    "Next.js",
    "React",
    "Node.js",
    "WebSockets",
    "MongoDB",
    "Redis",
    "Portfolio",
    "MAIT Delhi",
  ],
  authors: [{ name: "Aryan Maurya", url: "https://github.com/Aryan-artist" }],
  openGraph: {
    title: "Aryan Maurya | Full Stack Developer",
    description: "Full-stack web apps, real-time systems, and the trailers that launch them.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d1220" },
    { media: "(prefers-color-scheme: light)", color: "#f1f3f8" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-bg text-ink">
        <ThemeProvider>
          <IntroProvider>
            <Preloader />
            {children}
            <CustomCursor />
          </IntroProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}