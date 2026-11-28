"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { PreviewFrame } from "./PreviewFrame";

type Entry = { id: string; site: string; username: string; password: string };

const SEED: Entry[] = [
  { id: "1", site: "github.com", username: "aryan.dev", password: "k7!vR2qLm9" },
  { id: "2", site: "vercel.com", username: "aryan.dev", password: "Tz4#pW8nYc" },
  { id: "3", site: "cloudinary.com", username: "aryan.media", password: "m3Q$x9LbR1" },
];

const EMPTY = { site: "", username: "", password: "" };

const input =
  "w-full min-w-0 rounded-lg border border-line bg-bg px-3 py-2 text-[13px] placeholder:text-muted/70 focus:border-clip-3 focus:outline-none";

/** Save, copy, edit and delete entries, with masked passwords and toasts like the real app. */
export function PassPreview() {
  const [entries, setEntries] = useState<Entry[]>(SEED);
  const [form, setForm] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string; error?: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const nextId = useRef(4);
  const toastSeq = useRef(0);

  const notify = (text: string, error = false) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: ++toastSeq.current, text, error });
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.site.trim() || !form.username.trim() || !form.password.trim()) {
      notify("Please fill all the fields", true);
      return;
    }
    setEntries((list) => [...list, { ...form, id: String(nextId.current++) }]);
    setForm(EMPTY);
    setShow(false);
    notify("Password saved");
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard may be blocked in embedded previews; the toast still confirms the action */
    }
    notify("Copied to clipboard");
  };

  const edit = (entry: Entry) => {
    setForm({ site: entry.site, username: entry.username, password: entry.password });
    setEntries((list) => list.filter((x) => x.id !== entry.id));
    notify("Editing entry");
  };

  const remove = (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    setEntries((list) => list.filter((x) => x.id !== id));
    setConfirmId(null);
    notify("Password deleted");
  };

  return (
    <PreviewFrame url="password-manager-am.vercel.app" hint="Save a password" accent="var(--clip-3)">
      <div className="relative p-4 sm:p-5">
        <form onSubmit={save} className="space-y-2.5" noValidate>
          <label className="sr-only" htmlFor="pm-site">
            Website
          </label>
          <input
            id="pm-site"
            value={form.site}
            onChange={(e) => setForm({ ...form, site: e.target.value })}
            placeholder="Website URL"
            autoComplete="off"
            className={input}
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="sr-only" htmlFor="pm-user">
              Username
            </label>
            <input
              id="pm-user"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Username"
              autoComplete="off"
              className={input}
            />
            <div className="relative">
              <label className="sr-only" htmlFor="pm-pass">
                Password
              </label>
              <input
                id="pm-pass"
                type={show ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Password"
                autoComplete="new-password"
                className={`${input} pr-9`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-ink"
              >
                {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="h-9 w-full rounded-lg bg-clip-3 text-sm font-medium text-white transition-transform active:scale-[0.98]"
          >
            Save password
          </button>
        </form>

        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] gap-2 bg-raised px-3 py-2 text-[11px] text-muted">
            <span>Site</span>
            <span>Username</span>
            <span>Password</span>
            <span className="w-[3.75rem] text-right">Actions</span>
          </div>
          <ul className="max-h-48 overflow-y-auto">
            <AnimatePresence initial={false}>
              {entries.length === 0 && (
                <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-3 py-6 text-center text-xs text-muted">
                  No passwords saved yet. Add one above.
                </motion.li>
              )}
              {entries.map((e) => (
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] items-center gap-2 border-t border-line px-3 py-2 text-[12px]"
                >
                  {[e.site, e.username].map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => copy(v)}
                      title="Copy"
                      className="group flex min-w-0 items-center gap-1 text-left"
                    >
                      <span className="truncate">{v}</span>
                      <Copy className="h-3 w-3 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                    </button>
                  ))}
                  <button type="button" onClick={() => copy(e.password)} title="Copy password" className="group flex min-w-0 items-center gap-1 text-left">
                    <span className="truncate font-mono tracking-wider">{"*".repeat(e.password.length)}</span>
                    <Copy className="h-3 w-3 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </button>
                  <span className="flex w-[3.75rem] justify-end gap-0.5">
                    <button
                      type="button"
                      onClick={() => edit(e)}
                      aria-label={`Edit ${e.site}`}
                      className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-raised hover:text-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(e.id)}
                      onBlur={() => setConfirmId(null)}
                      aria-label={confirmId === e.id ? `Confirm delete ${e.site}` : `Delete ${e.site}`}
                      className={`grid h-7 w-7 place-items-center rounded-md transition-colors ${
                        confirmId === e.id ? "bg-clip-3 text-white" : "text-muted hover:bg-raised hover:text-ink"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <p className="mt-2 text-[11px] text-muted">Sample entries. Click a cell to copy, click delete twice to confirm.</p>

        <div className="pointer-events-none absolute bottom-4 right-4" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                className={`rounded-lg px-3 py-2 text-xs shadow-lg ${toast.error ? "bg-clip-3 text-white" : "bg-ink text-bg"}`}
              >
                {toast.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PreviewFrame>
  );
}
