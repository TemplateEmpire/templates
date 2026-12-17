/* DEMO_CONTENT
 * Feature deep-dive section components for /features. Each pillar gets
 * an alternating-layout panel with a custom SVG/HTML visual on one side
 * and copy + bullets on the other. The visuals are abstract broadcast-
 * graphic representations — NOT browser-chrome dashboard mockups —
 * matching the hero's design intent.
 *
 * Animation: declarative entry only — CSS `.animate-fade-up` with
 * staggered animationDelay. Server-renderable.
 */
import { Check, Crown, Radio, Activity, Users, Trophy } from "lucide-react";

export function FeatureSection({
  eyebrow,
  title,
  body,
  bullets,
  visual,
  flip,
  index,
}: {
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  visual: React.ReactNode;
  flip: boolean;
  index: number;
}) {
  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(3rem, 5vh, 5rem)", paddingBottom: "clamp(3rem, 5vh, 5rem)" }}
    >
      <div className="mx-auto max-w-7xl">
        <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
          {/* Text column */}
          <div className="animate-fade-up max-w-xl">
            <p className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
              <span className="mr-2 text-(--text-tertiary)">{String(index + 1).padStart(2, "0")}</span>
              {eyebrow}
            </p>
            <h2
              className="mb-4 font-display font-semibold tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(1.75rem, 2.5vw + 0.5rem, 2.75rem)", lineHeight: "1.05" }}
            >
              {title}
            </h2>
            <p className="mb-6 text-(--text-secondary) leading-relaxed">{body}</p>
            <ul className="flex flex-col gap-2.5">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent)" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Visual column */}
          <div className="animate-fade-up relative" style={{ animationDelay: "100ms" }}>
            <div className="relative overflow-hidden rounded-2xl border border-(--brand-accent)/20 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-6 shadow-[0_0_50px_var(--brand-glow)]">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, transparent 0px, transparent 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 4px)",
                }}
              />
              <div className="relative z-10">{visual}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Visual: Bracket tree (8-team) ─────────────────────────────────── */
export function TournamentBracketVisual() {
  return (
    <svg viewBox="0 0 480 280" className="h-auto w-full" role="img" aria-label="8-team bracket tree">
      <defs>
        <filter id="vis-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
          <feFlood floodColor="var(--brand-accent)" floodOpacity="0.5" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Round labels */}
      <g fill="var(--text-tertiary)" fontSize="9" fontFamily="var(--font-display)" fontWeight="600" letterSpacing="2">
        <text x="0" y="10">QUARTERS</text>
        <text x="170" y="10">SEMIS</text>
        <text x="320" y="10">FINAL</text>
        <text x="438" y="10" textAnchor="middle">★</text>
      </g>

      {/* Connectors */}
      <g fill="none" stroke="var(--brand-accent)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" filter="url(#vis-glow)">
        <polyline points="120,40 145,40 145,75 170,75" />
        <polyline points="120,110 145,110 145,75" />
        <polyline points="120,180 145,180 145,215 170,215" />
        <polyline points="120,250 145,250 145,215" />
        <polyline points="290,75 305,75 305,140 320,140" />
        <polyline points="290,215 305,215 305,140" />
        <polyline points="440,140 470,140" />
      </g>

      {/* Quarter cards */}
      {[
        { y: 16,  a: "APX", b: "NVA", aw: true,  bw: false },
        { y: 86,  a: "VTX", b: "LNX", aw: false, bw: true  },
        { y: 156, a: "ZNL", b: "ARC", aw: true,  bw: false },
        { y: 226, a: "PHX", b: "MTH", aw: false, bw: true  },
      ].map((m, i) => (
        <g key={i} transform={`translate(0,${m.y})`}>
          <rect width="120" height="48" rx="6" fill="var(--bg-surface)" stroke="var(--border-primary)" />
          <text x="10" y="20" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill={m.aw ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1">{m.a}</text>
          <text x="105" y="20" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={m.aw ? "var(--brand-accent)" : "var(--text-tertiary)"}>{m.aw ? 3 : Math.floor(Math.random() * 3)}</text>
          <line x1="0" y1="24" x2="120" y2="24" stroke="var(--border-subtle)" />
          <text x="10" y="42" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill={m.bw ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1">{m.b}</text>
          <text x="105" y="42" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={m.bw ? "var(--brand-accent)" : "var(--text-tertiary)"}>{m.bw ? 3 : Math.floor(Math.random() * 3)}</text>
        </g>
      ))}

      {/* Semis */}
      {[
        { y: 51,  a: "APX", b: "LNX", aw: true,  bw: false },
        { y: 191, a: "ZNL", b: "MTH", aw: true,  bw: false },
      ].map((m, i) => (
        <g key={`s${i}`} transform={`translate(170,${m.y})`}>
          <rect width="120" height="48" rx="6" fill="var(--bg-surface)" stroke="var(--border-primary)" />
          <text x="10" y="20" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill={m.aw ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1">{m.a}</text>
          <text x="105" y="20" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={m.aw ? "var(--brand-accent)" : "var(--text-tertiary)"}>{m.aw ? 3 : 1}</text>
          <line x1="0" y1="24" x2="120" y2="24" stroke="var(--border-subtle)" />
          <text x="10" y="42" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill={m.bw ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1">{m.b}</text>
          <text x="105" y="42" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={m.bw ? "var(--brand-accent)" : "var(--text-tertiary)"}>{m.bw ? 3 : 1}</text>
        </g>
      ))}

      {/* Final */}
      <g transform="translate(320, 116)">
        <rect width="120" height="48" rx="6" fill="color-mix(in oklch, var(--brand-accent) 10%, var(--bg-surface))" stroke="var(--brand-accent)" strokeWidth="1.4" />
        <text x="10" y="20" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill="var(--brand-accent)" letterSpacing="1">APX</text>
        <text x="105" y="20" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill="var(--brand-accent)">3</text>
        <line x1="0" y1="24" x2="120" y2="24" stroke="var(--border-subtle)" />
        <text x="10" y="42" fontSize="11" fontFamily="var(--font-display)" fontWeight="700" fill="var(--text-tertiary)" letterSpacing="1">ZNL</text>
        <text x="105" y="42" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill="var(--text-tertiary)">2</text>
      </g>
    </svg>
  );
}

/* ─── Visual: Roster table ──────────────────────────────────────────── */
export function RosterTableVisual() {
  const ROSTER = [
    { tag: "APX", name: "Apex Riders",   role: "Captain",   tier: "Diamond",  elo: 2847 },
    { tag: "APX", name: "Cypher",        role: "Entry",     tier: "Diamond",  elo: 2791 },
    { tag: "APX", name: "Volta",         role: "Support",   tier: "Diamond",  elo: 2755 },
    { tag: "APX", name: "Hex",           role: "Sniper",    tier: "Platinum", elo: 2712 },
    { tag: "APX", name: "Vapor",         role: "Substitute",tier: "Platinum", elo: 2690 },
  ];
  const TIER_C: Record<string, string> = {
    Diamond:  "var(--chart-2)",
    Platinum: "var(--chart-1)",
  };
  return (
    <div className="font-display">
      <div className="mb-3 flex items-center gap-2">
        <Users className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
          Apex Riders &middot; Active Roster
        </span>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-(--border-subtle) text-[9px] uppercase tracking-[0.18em] text-(--text-tertiary)">
            <th className="pb-2 font-semibold">Player</th>
            <th className="pb-2 font-semibold">Role</th>
            <th className="pb-2 font-semibold">Tier</th>
            <th className="pb-2 text-right font-semibold">ELO</th>
          </tr>
        </thead>
        <tbody>
          {ROSTER.map((p, i) => (
            <tr key={p.name} className="border-b border-(--border-subtle)/60 last:border-0">
              <td className="py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-wider text-(--brand-accent)">{p.tag}</span>
                  <span className="text-sm font-semibold text-(--text-primary)">{p.name}</span>
                  {i === 0 && <Crown className="h-3 w-3 text-(--brand-accent)" aria-hidden="true" />}
                </div>
              </td>
              <td className="py-2.5 text-xs text-(--text-secondary)">{p.role}</td>
              <td className="py-2.5">
                <span
                  className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em]"
                  style={{
                    color: TIER_C[p.tier],
                    backgroundColor: `color-mix(in oklch, ${TIER_C[p.tier]} 10%, transparent)`,
                    borderColor: `color-mix(in oklch, ${TIER_C[p.tier]} 28%, transparent)`,
                  }}
                >
                  {p.tier}
                </span>
              </td>
              <td className="py-2.5 text-right font-mono text-sm font-semibold text-(--text-primary) tabular-nums">
                {p.elo.toLocaleString("en-US")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Visual: Match tracker tabs ────────────────────────────────────── */
export function MatchTrackerVisual() {
  const TABS = [
    { label: "Live", count: 4, active: true },
    { label: "Upcoming", count: 12 },
    { label: "Completed", count: 87 },
  ];
  const MATCHES = [
    { a: "APX", b: "NVA", aSc: 2, bSc: 1, status: "live", time: "47:23", live: true },
    { a: "LNX", b: "VTX", aSc: 1, bSc: 1, status: "live", time: "12:08", live: true },
    { a: "ZNL", b: "ARC", aSc: 0, bSc: 0, status: "live", time: "00:54", live: true },
  ];
  return (
    <div className="font-display">
      {/* Tabs */}
      <div className="mb-4 flex items-center gap-1 border-b border-(--border-subtle)">
        {TABS.map((t) => (
          <div
            key={t.label}
            className={`relative flex items-center gap-2 px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] ${
              t.active ? "text-(--brand-accent)" : "text-(--text-tertiary)"
            }`}
          >
            {t.label}
            <span className="rounded bg-(--bg-deep) px-1.5 py-0.5 font-mono text-[10px]">{t.count}</span>
            {t.active && (
              <span className="absolute bottom-0 left-0 right-0 h-px bg-(--brand-accent)" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>

      {/* Live match rows */}
      <div className="flex flex-col gap-2">
        {MATCHES.map((m, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-deep) px-3 py-2.5">
            {m.live && (
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 animate-pulse rounded-full"
                style={{ backgroundColor: "var(--severity-success)" }}
                aria-hidden="true"
              />
            )}
            <span className="text-xs font-bold tracking-wider text-(--brand-accent)">{m.a}</span>
            <span className="font-mono text-base font-bold tabular-nums text-(--text-primary)">
              {m.aSc}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">vs</span>
            <span className="font-mono text-base font-bold tabular-nums text-(--text-secondary)">
              {m.bSc}
            </span>
            <span className="text-xs font-bold tracking-wider text-(--text-secondary)">{m.b}</span>
            <span className="ml-auto font-mono text-xs text-(--text-tertiary)">{m.time}</span>
            <Activity className="h-3.5 w-3.5 text-(--severity-success)" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Visual: Player stats radar + tier ─────────────────────────────── */
export function PlayerStatsVisual() {
  /* 5-axis radar chart with two overlaid players: Cypher (filled) vs avg.
   * Axes: Aim, Movement, Game Sense, Comms, Util. Values 0–10 at 5 axis
   * angles (90° apart radially around centre 140,140 with radius 100). */
  const axes = ["AIM", "MOVE", "SENSE", "COMMS", "UTIL"];
  const cypher = [9.2, 7.8, 8.6, 6.4, 7.1];
  const avg    = [6.5, 6.2, 6.0, 6.8, 5.9];

  function pointsForValues(vals: number[], scale = 10): string {
    const cx = 140, cy = 140, r = 100;
    return vals
      .map((v, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / vals.length;
        const dist = (v / scale) * r;
        return `${(cx + dist * Math.cos(angle)).toFixed(1)},${(cy + dist * Math.sin(angle)).toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="font-display">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
            Cypher &middot; Diamond II
          </span>
        </div>
        <span
          className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em]"
          style={{
            color: "var(--chart-2)",
            backgroundColor: "color-mix(in oklch, var(--chart-2) 10%, transparent)",
            borderColor: "color-mix(in oklch, var(--chart-2) 28%, transparent)",
          }}
        >
          Diamond
        </span>
      </div>
      <svg viewBox="0 0 280 280" className="block h-auto w-full max-w-[280px]" role="img" aria-label="Player skill radar chart">
        {/* Grid rings */}
        {[0.25, 0.5, 0.75, 1.0].map((scale, i) => {
          const ringPoints = [0, 1, 2, 3, 4]
            .map((idx) => {
              const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
              const cx = 140, cy = 140, r = 100 * scale;
              return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
            })
            .join(" ");
          return <polygon key={i} points={ringPoints} fill="none" stroke="var(--radar-grid)" strokeWidth="1" />;
        })}
        {/* Avg shape */}
        <polygon points={pointsForValues(avg)} fill="var(--text-tertiary)" fillOpacity="0.1" stroke="var(--text-tertiary)" strokeWidth="1.4" strokeOpacity="0.5" />
        {/* Cypher shape */}
        <polygon points={pointsForValues(cypher)} fill="var(--brand-accent)" fillOpacity="0.25" stroke="var(--brand-accent)" strokeWidth="2" />
        {/* Axis labels */}
        {axes.map((label, i) => {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          const cx = 140, cy = 140, r = 122;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          return (
            <text
              key={label}
              x={x}
              y={y}
              fontSize="10"
              fontFamily="var(--font-display)"
              fontWeight="700"
              fill="var(--text-secondary)"
              textAnchor="middle"
              dominantBaseline="middle"
              letterSpacing="1.5"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

/* ─── Visual: Stream hub embed cards ────────────────────────────────── */
export function StreamHubVisual() {
  const STREAMS = [
    { caster: "RiftBroadcast", title: "Spring Cup Open · Finals", viewers: 12453, live: true },
    { caster: "ApexCommentary", title: "Apex Riders vs Lynx Squadron", viewers: 8721, live: true },
    { caster: "ZenithCircuit", title: "Week 14 Highlights", viewers: 1842, live: false },
  ];
  return (
    <div className="font-display">
      <div className="mb-3 flex items-center gap-2">
        <Radio className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
          Stream Hub
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {STREAMS.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-deep) p-2.5"
          >
            {/* Thumbnail placeholder — gradient with play glyph */}
            <div className="relative flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded bg-gradient-to-br from-(--brand-accent)/40 to-(--brand-accent)/5">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-(--text-primary)/80" aria-hidden="true">
                <path d="M8 5l11 7L8 19V5z" fill="currentColor" />
              </svg>
              {s.live && (
                <span
                  className="absolute right-1 top-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                  style={{ backgroundColor: "var(--severity-success)" }}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold uppercase tracking-wide text-(--text-primary)">
                {s.title}
              </p>
              <p className="text-[10px] text-(--text-tertiary)">{s.caster}</p>
            </div>
            <div className="shrink-0 text-right">
              {s.live ? (
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                  ● Live
                </span>
              ) : (
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--text-tertiary)">
                  VOD
                </span>
              )}
              <p className="font-mono text-[10px] text-(--text-tertiary) tabular-nums">
                {s.viewers.toLocaleString("en-US")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
