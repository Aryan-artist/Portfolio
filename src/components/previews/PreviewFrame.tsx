export function PreviewFrame({
  url,
  hint,
  children,
  accent,
}: {
  url: string;
  hint: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-cursor="label"
      data-cursor-text={hint}
      data-cursor-color={accent}
      className="relative overflow-hidden rounded-2xl border border-line bg-surface"
      style={{ boxShadow: `0 30px 80px -40px color-mix(in oklab, ${accent} 55%, transparent)` }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="truncate rounded-md bg-raised px-2.5 py-1 font-mono text-[11px] text-muted">{url}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} aria-hidden />
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}