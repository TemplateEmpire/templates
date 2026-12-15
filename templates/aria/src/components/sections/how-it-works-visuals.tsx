/* DEMO_CONTENT */
/*
 * Visual mockups for the "How it works" landing-page section.
 * The neutral integration names and any sample preview text inside these
 * mockups are placeholder content.
 * Replace integration names with the SaaS tools you actually integrate
 * with, and update the visual snippets to reflect your real flow before
 * publishing. See DEMO_CONTENT.md for the full checklist.
 */
"use client";

/* ─── Step visual mockups (distinct per step) ───────────────────────────── */

export function ConnectVisual() {
  const integrations = [
    { name: "Pages", connected: true },
    { name: "Atlas", connected: true },
    { name: "Pulse", connected: false },
    { name: "Trail", connected: false },
  ];
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 shadow-2xl shadow-black/30 brand-glow-border dark:bg-(--brand-surface-tint) brand-glow-card">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
        Connect your tools
      </p>
      <div className="flex flex-col gap-2.5">
        {integrations.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-[var(--glass-10)]" />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {item.name}
              </span>
            </div>
            {item.connected ? (
              <span className="text-xs font-medium text-[var(--brand-accent-text)]">
                Connected
              </span>
            ) : (
              <div className="rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-tertiary)]">
                Connect
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VoiceVisual() {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 shadow-2xl shadow-black/30 brand-glow-border dark:bg-(--brand-surface-tint) brand-glow-card">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
        Brand Voice
      </p>
      {[
        { label: "Tone", value: "Professional", pct: 75 },
        { label: "Formality", value: "Semi-formal", pct: 60 },
        { label: "Creativity", value: "Balanced", pct: 50 },
      ].map((item) => (
        <div key={item.label} className="mb-3.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">
              {item.label}
            </span>
            <span className="text-xs font-medium text-[var(--brand-accent-text)]">
              {item.value}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--brand-accent)]"
              style={{ width: `${item.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WriteVisual() {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 shadow-2xl shadow-black/30 brand-glow-border dark:bg-(--brand-surface-tint) brand-glow-card">
      <div className="mb-3 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" />
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          Product Launch Email
        </span>
      </div>
      <div className="mb-2 h-2 w-full rounded bg-[var(--text-primary)]/10" />
      <div className="mb-2 h-2 w-5/6 rounded bg-[var(--text-primary)]/10" />
      <div className="mb-3 h-2 w-2/3 rounded bg-[var(--text-primary)]/10" />
      {/* Inline AI suggestion */}
      <div className="mb-3 rounded-lg border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/5 p-3">
        <div className="mb-1.5 h-2 w-full rounded bg-[var(--glass-12)]" />
        <div className="h-2 w-3/4 rounded bg-[var(--glass-12)]" />
      </div>
      <div className="mb-2 h-2 w-full rounded bg-[var(--text-primary)]/10" />
      {/* Quality score placeholder */}
      <div className="mt-4 flex items-center gap-3 rounded-lg bg-[var(--bg-elevated)] px-3 py-2">
        <span className="text-[10px] text-[var(--text-tertiary)]">Voice Score</span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div className="h-full rounded-full bg-[var(--brand-accent)]" style={{ width: "64%" }} />
        </div>
        <span className="text-xs font-semibold text-[var(--brand-accent-text)]">Good</span>
      </div>
    </div>
  );
}

export const VISUALS = [ConnectVisual, VoiceVisual, WriteVisual] as const;
