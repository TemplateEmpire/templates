/* DEMO_CONTENT
 * Dashboard overview for Rift Gaming/Esports kit. Per Rift spec:
 * "Live tournament count, active matches ticker, total prize pool
 * across all tournaments, registered players; 30-day activity area
 * chart; featured upcoming tournament card with countdown; recent
 * match results feed."
 *
 * All numbers and entities below are mock — wire to your real
 * tournament back end via SITE_CONFIG.api.baseUrl before publishing.
 *
 * Animation: declarative entry only — CSS `.animate-fade-up` with
 * staggered animationDelay. Server-renderable.
 */
import Link from "next/link";
import {
  Trophy,
  Activity,
  DollarSign,
  Users,
  ArrowRight,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import {
  DASHBOARD_KPIS,
  ACTIVITY_30D,
  TOURNAMENTS,
  MATCHES,
} from "@/lib/dashboard-data";

const KPI_ICONS = [Trophy, Activity, DollarSign, Users] as const;

export default function DashboardPage() {
  const featuredUpcoming = TOURNAMENTS.find((t) => t.status === "upcoming");
  const liveMatches = MATCHES.filter((m) => m.status === "live").slice(0, 3);
  const recentResults = MATCHES.filter((m) => m.status === "completed").slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col gap-1">
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Overview
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
          Tournament command centre
        </h1>
        <p className="text-sm text-(--text-tertiary)">
          Live brackets, prize pool roll-up, and recent match results across every event you run.
        </p>
      </header>

      {/* KPI strip */}
      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {DASHBOARD_KPIS.map((kpi, i) => {
          const Icon = KPI_ICONS[i];
          return (
            <div
              key={kpi.label}
              className="animate-fade-up relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
              style={{ animationDelay: `${50 + i * 60}ms` }}
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-(--brand-accent) opacity-[0.06] blur-2xl"
                aria-hidden="true"
              />
              <div className="mb-3 flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />}
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                  {kpi.label}
                </span>
              </div>
              <div className="font-display text-2xl font-bold tabular-nums text-(--text-primary) md:text-3xl">
                {kpi.value}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs">
                <ArrowUpRight className="h-3 w-3" style={{ color: "var(--severity-success)" }} aria-hidden="true" />
                <span style={{ color: "var(--severity-success)" }}>{kpi.delta}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Activity chart + featured tournament */}
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        {/* Activity area chart */}
        <section
          className="animate-fade-up col-span-2 relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "300ms" }}
          aria-label="30-day activity"
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              30-day activity
            </h2>
            <span className="font-mono text-xs text-(--text-tertiary)">
              {ACTIVITY_30D.reduce((a, b) => a + b, 0).toLocaleString("en-US")} matches
            </span>
          </div>
          <p className="mb-4 text-xs text-(--text-tertiary)">
            Daily match completions across all tournaments
          </p>
          <ActivityChart values={ACTIVITY_30D} />
        </section>

        {/* Featured upcoming */}
        {featuredUpcoming && (
          <section
            className="animate-fade-up relative flex flex-col overflow-hidden rounded-2xl border border-(--brand-accent)/30 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5 shadow-[0_0_50px_var(--brand-glow)]"
            style={{ animationDelay: "360ms" }}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent 0px, transparent 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 4px)",
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-1 flex-col">
              <div className="mb-2 flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-(--brand-accent)" aria-hidden="true" />
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--brand-accent-text)">
                  Featured · Upcoming
                </span>
              </div>
              <h3 className="mb-1 font-display text-lg font-semibold text-(--text-primary)">
                {featuredUpcoming.name}
              </h3>
              <p className="mb-4 text-xs text-(--text-tertiary)">
                {featuredUpcoming.game} &middot; {featuredUpcoming.format} &middot; {featuredUpcoming.teamCount} teams
              </p>

              <div className="mb-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-white/8 bg-(--bg-deep) px-3 py-2">
                  <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                    Prize pool
                  </p>
                  <p className="font-mono text-base font-bold text-(--brand-accent)">
                    {featuredUpcoming.prizePool}
                  </p>
                </div>
                <div className="rounded-lg border border-white/8 bg-(--bg-deep) px-3 py-2">
                  <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                    Starts
                  </p>
                  <p className="font-display text-sm font-semibold text-(--text-primary)">
                    {featuredUpcoming.detail.replace("Starts in ", "")}
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/tournaments/"
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
              >
                View bracket
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </div>

      {/* Live matches + recent results */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <section
          className="animate-fade-up relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "420ms" }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Live now
            </h2>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                style={{ backgroundColor: "var(--severity-success)" }}
              />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                {liveMatches.length} live
              </span>
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {liveMatches.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-lg border border-white/6 bg-(--bg-deep) px-3 py-2.5">
                <span className="font-display text-xs font-bold tracking-wider text-(--brand-accent)">{m.teamA.tag}</span>
                <span className="font-mono text-sm font-bold tabular-nums text-(--text-primary)">{m.teamA.score}</span>
                <span className="font-display text-[10px] uppercase tracking-wider text-(--text-tertiary)">vs</span>
                <span className="font-mono text-sm font-bold tabular-nums text-(--text-secondary)">{m.teamB.score}</span>
                <span className="font-display text-xs font-bold tracking-wider text-(--text-secondary)">{m.teamB.tag}</span>
                <span className="ml-auto font-mono text-xs text-(--text-tertiary)">{m.time}</span>
                <Activity className="h-3.5 w-3.5" style={{ color: "var(--severity-success)" }} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </section>

        <section
          className="animate-fade-up relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "480ms" }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Recent results
            </h2>
            <Link
              href="/dashboard/matches/"
              className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--brand-accent-text) hover:text-(--brand-accent)"
            >
              View all
            </Link>
          </div>
          <ul className="flex flex-col gap-2">
            {recentResults.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-lg border border-white/6 bg-(--bg-deep) px-3 py-2.5">
                <span className="font-display text-xs font-bold tracking-wider text-(--brand-accent)">{m.teamA.tag}</span>
                <span className="font-mono text-sm font-bold tabular-nums text-(--text-primary)">{m.teamA.score}</span>
                <span className="font-display text-[10px] uppercase tracking-wider text-(--text-tertiary)">vs</span>
                <span className="font-mono text-sm font-bold tabular-nums text-(--text-secondary)">{m.teamB.score}</span>
                <span className="font-display text-xs font-bold tracking-wider text-(--text-secondary)">{m.teamB.tag}</span>
                <span className="ml-auto font-mono text-xs text-(--text-tertiary)">{m.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
