"use client";

/*
 * Feature visualisations (small product mocks).
 *
 * Each Pillars card needs a visual fragment that
 * reads as "real product UI", not a stock illustration. These are decorative
 * — every viz panel sits inside an `aria-hidden` wrapper in pillars.tsx; the
 * promise + caption carry the semantic meaning for screen readers.
 *
 * Pruned to the three vizzes the three pillars use (audience-cluster,
 * ab-paired, attribution-stacked) when the six-card features section was
 * retired; the builder / pipeline / deliverability mocks went with it.
 *
 * SSR/hydration discipline (see pitfall P094): no Math.random,
 * Date.now, or float drift. All sizes/positions are integer or
 * deterministic. No CSS shorthand inside style{{}} on motion.X.
 */

export type VizKind =
  | "audience-cluster"
  | "ab-paired"
  | "attribution-stacked";

export function FeatureViz({ kind }: { kind: VizKind }) {
  switch (kind) {
    case "audience-cluster":
      return <AudienceClusterViz />;
    case "ab-paired":
      return <ABPairedViz />;
    case "attribution-stacked":
      return <AttributionStackedViz />;
  }
}

const SHELL =
  "relative w-full aspect-[12/7] max-w-[280px] rounded-xl bg-(--surface-2) border border-(--border) overflow-hidden card-shadow-premium";

/* ── Audience cluster — three small dot-clusters, ember + amber + grey ── */
function AudienceClusterViz() {
  /* Pre-computed deterministic positions — keeps SSR/CSR identical. */
  const dots: Array<{
    cx: number;
    cy: number;
    r: number;
    color: string;
    glow: number;
  }> = [
    /* Cluster 1 — Engaged (ember) — top-left */
    { cx: 38, cy: 38, r: 4, color: "var(--p-accent-500)", glow: 1 },
    { cx: 50, cy: 32, r: 2.5, color: "var(--p-accent-500)", glow: 0 },
    { cx: 30, cy: 48, r: 2.5, color: "var(--p-accent-500)", glow: 0 },
    { cx: 45, cy: 50, r: 2, color: "var(--p-accent-500)", glow: 0 },
    { cx: 56, cy: 42, r: 2, color: "var(--p-accent-500)", glow: 0 },
    /* Cluster 2 — At risk (amber) — top-right */
    { cx: 165, cy: 36, r: 3, color: "var(--p-status-bounced)", glow: 0 },
    { cx: 175, cy: 48, r: 2, color: "var(--p-status-bounced)", glow: 0 },
    { cx: 152, cy: 50, r: 2, color: "var(--p-status-bounced)", glow: 0 },
    { cx: 184, cy: 32, r: 2, color: "var(--p-status-bounced)", glow: 0 },
    /* Cluster 3 — Dormant (grey) — bottom-centre */
    { cx: 110, cy: 100, r: 2.5, color: "var(--p-cluster-dormant)", glow: 0 },
    { cx: 122, cy: 108, r: 2, color: "var(--p-cluster-dormant)", glow: 0 },
    { cx: 98, cy: 108, r: 2, color: "var(--p-cluster-dormant)", glow: 0 },
    { cx: 130, cy: 96, r: 2, color: "var(--p-cluster-dormant)", glow: 0 },
    { cx: 100, cy: 90, r: 1.5, color: "var(--p-cluster-dormant)", glow: 0 },
  ];

  return (
    <div className={SHELL}>
      <svg
        viewBox="0 0 240 140"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Radar guide rings */}
        <circle
          cx="120"
          cy="70"
          r="60"
          fill="none"
          stroke="var(--border)"
          strokeWidth="0.5"
          strokeDasharray="2 3"
          opacity="0.4"
        />
        <circle
          cx="120"
          cy="70"
          r="30"
          fill="none"
          stroke="var(--border)"
          strokeWidth="0.5"
          opacity="0.4"
        />
        {dots.map((d, i) => (
          <g key={i}>
            {d.glow > 0 && (
              <circle
                cx={d.cx}
                cy={d.cy}
                r={d.r * 2.2}
                fill={d.color}
                opacity="0.18"
              />
            )}
            <circle cx={d.cx} cy={d.cy} r={d.r} fill={d.color} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ── A/B paired — two stacked cards + confidence bar ── */
function ABPairedViz() {
  return (
    <div className={SHELL}>
      <div className="absolute inset-0 p-3 flex flex-col gap-2.5">
        {/* Variant pair */}
        <div className="relative flex-1">
          {/* Variant A — back card */}
          <div
            className="absolute left-0 top-0 w-3/5 h-[58px] rounded-md bg-(--surface-3) p-2 flex flex-col justify-between"
            style={{
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor: "var(--border)",
            }}
          >
            <span className="text-[8px] font-mono uppercase tracking-wider text-(--muted-fg)">
              Variant A
            </span>
            <div className="space-y-1">
              <div className="h-1 w-full rounded bg-(--muted-fg)/30" />
              <div className="h-1 w-4/5 rounded bg-(--muted-fg)/30" />
            </div>
            <span className="text-[8px] font-mono tabular-nums text-(--muted-fg)">
              CTR 2.4%
            </span>
          </div>
          {/* Variant B — front card with ember halo */}
          <div
            className="absolute right-0 top-2 w-3/5 h-[58px] rounded-md bg-(--surface-3) p-2 flex flex-col justify-between"
            style={{
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor: "var(--primary)",
              boxShadow: "0 0 16px var(--glow-strong)",
            }}
          >
            <span className="text-[8px] font-mono uppercase tracking-wider text-(--primary)">
              Variant B
            </span>
            <div className="space-y-1">
              <div className="h-1 w-full rounded bg-(--primary)/60" />
              <div className="h-1 w-4/5 rounded bg-(--primary)/60" />
            </div>
            <span className="text-[8px] font-mono tabular-nums text-(--primary) font-semibold">
              CTR 4.1% ↑
            </span>
          </div>
        </div>
        {/* Confidence bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] font-mono">
            <span className="text-(--muted-fg)">Confidence</span>
            <span className="tabular-nums text-(--fg) font-semibold">73%</span>
          </div>
          <div className="h-1 rounded-full bg-(--muted)/60 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: "73%", backgroundColor: "var(--primary)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Attribution stacked — bar + total ── */
function AttributionStackedViz() {
  const segments = [
    { label: "Email", pct: 42, color: "var(--p-accent-500)" },
    { label: "Social", pct: 24, color: "var(--p-cluster-info)" },
    { label: "Search", pct: 22, color: "var(--p-status-clicked)" },
    { label: "Direct", pct: 12, color: "var(--p-status-bounced)" },
  ];
  return (
    <div className={SHELL}>
      <div className="absolute inset-0 p-3 flex flex-col gap-2 justify-center">
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-2xl font-bold tabular-nums text-(--fg)"
            style={{ fontFeatureSettings: '"tnum"', fontFamily: "var(--font-mono, ui-monospace)" }}
          >
            $4,827
          </span>
          <span className="text-[10px] text-(--muted-fg) font-mono">attributed</span>
        </div>

        {/* Stacked bar */}
        <div className="h-3.5 rounded-full overflow-hidden flex bg-(--muted)/50">
          {segments.map((s) => (
            <div
              key={s.label}
              style={{ width: `${s.pct}%`, backgroundColor: s.color }}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-2.5 gap-y-1">
          {segments.map((s) => (
            <span
              key={s.label}
              className="inline-flex items-center gap-1 text-[9px] font-mono text-(--muted-fg)"
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              {s.label}
              <span className="tabular-nums text-(--fg)/80">{s.pct}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

