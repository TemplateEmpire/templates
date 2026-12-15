/* Feature card mini surface previews. One small SVG/JSX preview per feature
 * in the Collection grid — each illustrates what the feature looks like in
 * the actual product (mini portfolio tiles, calendar sync dots, gantt bars,
 * status grid, inbox threads, sparkline) without shipping any photo assets.
 *
 * Server component — pure markup, no client state. Sits inside the postcard
 * photo-frame area between the top destination tag + stamp and the bottom
 * caption strip. Existing OKLCH tokens only — no new colours introduced.
 */

export type PreviewKind =
  | "portfolio"
  | "channels"
  | "gantt"
  | "status-tiles"
  | "inbox"
  | "revpar";

/* All previews render inside a uniform centre-stage box so the postcard
 * frame keeps its proportions across cards. Pure SVG/CSS — no Lucide
 * imports here (the icon is already in the top-left destination tag). */
export function FeaturePreview({ kind }: { kind: PreviewKind }) {
  switch (kind) {
    case "portfolio":
      return <PortfolioPreview />;
    case "channels":
      return <ChannelsPreview />;
    case "gantt":
      return <GanttPreview />;
    case "status-tiles":
      return <StatusTilesPreview />;
    case "inbox":
      return <InboxPreview />;
    case "revpar":
      return <RevparPreview />;
  }
}

/* Wrapper centres each preview, applies a subtle frosted-glass plate so
 * the gradient back-plate reads as the "photo" and the preview reads as
 * an overlay UI. */
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-5 pb-6 pt-12">
      <div className="w-full max-w-[160px] rounded-md bg-white/85 p-2.5 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.25)] backdrop-blur-sm dark:bg-[var(--bg-surface)]/85">
        {children}
      </div>
    </div>
  );
}

/* 1. Portfolio — 2x2 grid of mini property cards each with an
 *    occupancy ring + a one-letter property initial. */
function PortfolioPreview() {
  const tiles = [
    { initial: "T", occupancy: 0.85, tone: "var(--brand-accent)" },
    { initial: "L", occupancy: 0.62, tone: "var(--severity-info)" },
    { initial: "C", occupancy: 0.95, tone: "var(--severity-success)" },
    { initial: "B", occupancy: 0.40, tone: "var(--severity-warning)" },
  ];
  return (
    <Stage>
      <div className="grid grid-cols-2 gap-1.5">
        {tiles.map((t) => (
          <div
            key={t.initial}
            className="flex aspect-square flex-col items-center justify-center rounded-sm bg-[var(--bg-elevated)] p-1.5"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="none" stroke="var(--border-subtle)" strokeWidth="2" />
              <circle
                cx="12" cy="12" r="10" fill="none"
                stroke={t.tone}
                strokeWidth="2"
                strokeDasharray={`${Math.round(t.occupancy * 62.8)} 62.8`}
                strokeDashoffset="0"
                transform="rotate(-90 12 12)"
              />
              <text x="12" y="15" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--text-primary)">
                {t.initial}
              </text>
            </svg>
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* 2. Channels — calendar grid with sync dots on synced days. */
function ChannelsPreview() {
  // 7 days × 4 rows = 4-week calendar strip; some cells filled, some empty
  const cells = Array.from({ length: 28 }, (_, i) => {
    const filled = [1, 2, 3, 5, 8, 9, 12, 14, 15, 19, 22, 23, 25].includes(i);
    return filled;
  });
  return (
    <Stage>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((filled, i) => (
          <div
            key={i}
            className="aspect-square rounded-[2px]"
            style={{
              backgroundColor: filled ? "var(--brand-accent)" : "var(--bg-elevated)",
              opacity: filled ? 0.85 : 1,
            }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[7px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        <span>5 ch · live</span>
        <span style={{ color: "var(--severity-success)" }}>● sync</span>
      </div>
    </Stage>
  );
}

/* 3. Gantt — 4 channel-coloured horizontal bars at offsets,
 *    suggesting reservation timeline. */
function GanttPreview() {
  const bars = [
    { tone: "var(--brand-accent)",       offset: 5,  width: 35 },
    { tone: "var(--severity-info)",      offset: 25, width: 50 },
    { tone: "var(--severity-success)",   offset: 10, width: 60 },
    { tone: "var(--severity-warning)",   offset: 40, width: 30 },
  ];
  return (
    <Stage>
      <div className="space-y-1.5">
        {bars.map((b, i) => (
          <div key={i} className="relative h-2 w-full rounded-[1px] bg-[var(--bg-elevated)]">
            <div
              className="absolute h-full rounded-[1px]"
              style={{
                left: `${b.offset}%`,
                width: `${b.width}%`,
                backgroundColor: b.tone,
                opacity: 0.85,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 grid grid-cols-7 gap-[2px]">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-px bg-[var(--border-subtle)]" />
        ))}
      </div>
    </Stage>
  );
}

/* 4. Status tiles — 2x3 grid of cleaning-status tiles with
 *    colour-coded states. */
function StatusTilesPreview() {
  const states = [
    { label: "C", tone: "var(--severity-success)" }, // clean
    { label: "D", tone: "var(--severity-warning)" }, // dirty
    { label: "P", tone: "var(--severity-info)" },    // in progress
    { label: "C", tone: "var(--severity-success)" },
    { label: "X", tone: "var(--severity-danger)" },  // do not disturb
    { label: "C", tone: "var(--severity-success)" },
  ];
  return (
    <Stage>
      <div className="grid grid-cols-3 gap-1.5">
        {states.map((s, i) => (
          <div
            key={i}
            className="flex aspect-square items-center justify-center rounded-sm text-[9px] font-bold"
            style={{
              backgroundColor: s.tone,
              color: "white",
              opacity: 0.9,
            }}
          >
            {s.label}
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* 5. Inbox — 3 stacked thread rows each with avatar + channel badge + lines. */
function InboxPreview() {
  const threads = [
    { initials: "JM", tone: "var(--brand-accent)" },
    { initials: "AR", tone: "var(--severity-info)" },
    { initials: "KS", tone: "var(--severity-success)" },
  ];
  return (
    <Stage>
      <div className="space-y-1.5">
        {threads.map((t, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-white"
              style={{ backgroundColor: t.tone }}
            >
              {t.initials}
            </div>
            <div className="flex-1 space-y-0.5">
              <div className="h-1 w-3/4 rounded-full bg-[var(--bg-elevated)]" />
              <div className="h-1 w-1/2 rounded-full bg-[var(--bg-elevated)]" />
            </div>
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* 6. RevPAR — tiny sparkline + KPI badges. */
function RevparPreview() {
  // Smooth-ish path through 7 points trending up
  const points = [10, 14, 12, 18, 16, 22, 26];
  const path = points
    .map((y, i) => {
      const x = (i / (points.length - 1)) * 100;
      const yPct = 100 - (y / 30) * 100;
      return `${i === 0 ? "M" : "L"} ${x} ${yPct}`;
    })
    .join(" ");
  return (
    <Stage>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[7px] font-semibold uppercase tracking-wider">
          <span className="text-[var(--text-secondary)]">RevPAR</span>
          <span style={{ color: "var(--severity-success)" }}>+22%</span>
        </div>
        <svg viewBox="0 0 100 30" className="h-8 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="revpar-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${path} L 100 30 L 0 30 Z`} fill="url(#revpar-fill)" />
          <path d={path} fill="none" stroke="var(--brand-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="grid grid-cols-3 gap-1 text-center text-[6px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          <div className="rounded-sm bg-[var(--bg-elevated)] py-0.5">ADR</div>
          <div className="rounded-sm bg-[var(--bg-elevated)] py-0.5">Occ</div>
          <div className="rounded-sm bg-[var(--bg-elevated)] py-0.5">LOS</div>
        </div>
      </div>
    </Stage>
  );
}
