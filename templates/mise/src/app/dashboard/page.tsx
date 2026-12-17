/* DEMO_CONTENT
 * Mise dashboard overview — tonight's covers, revenue, and reservation timeline.
 * Replace with real data sources before publishing.
 */
import Link from "next/link";
import {
  ArrowRight, ArrowUp, ArrowDown, Minus,
  Users, CalendarDays, BarChart3, ChefHat, Star, Package,
} from "lucide-react";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import { KPIS_TODAY, COVERS_7_DAY, RESERVATIONS } from "@/lib/dashboard-data";

const TREND_ICON = { up: ArrowUp, down: ArrowDown, flat: Minus };
const TREND_HUE = { up: "success", down: "info", flat: "info" } as const;

const QUICK_LINKS = [
  { label: "Floor plan",       href: "/dashboard/reservations/", description: "Seat tonight's bookings", Icon: CalendarDays },
  { label: "Kitchen display",  href: "/dashboard/orders/",       description: "Tickets on the pass",     Icon: ChefHat },
  { label: "Inventory",        href: "/dashboard/inventory/",    description: "Stock + waste log",       Icon: Package },
  { label: "Reviews",          href: "/dashboard/reviews/",      description: "Today's reviews",         Icon: Star },
] as const;

export default function DashboardOverviewPage() {
  const maxCovers = Math.max(...COVERS_7_DAY.map((d) => d.covers));
  const upcomingReservations = RESERVATIONS.slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome */}
      <header className="flex flex-col gap-2">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Service · Tonight
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>
          Service starts in{" "}
          <span style={{ color: "var(--brand-accent-text)" }}>2 hours</span>
        </h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Twelve reservations on the books and three tables already turning. Walk-in waitlist is open.
        </p>
      </header>

      {/* KPI tiles */}
      <section aria-label="Tonight's metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPIS_TODAY.map((kpi) => {
          const TrendIcon = TREND_ICON[kpi.trend];
          const sev = TREND_HUE[kpi.trend];
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                  {kpi.label}
                </p>
                <BarChart3 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight">{kpi.value}</p>
              <div className="mt-1 flex items-center gap-1.5 text-xs">
                <span
                  className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold"
                  style={{
                    color: `var(--severity-${sev})`,
                    background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
                  }}
                >
                  <TrendIcon className="h-3 w-3" aria-hidden="true" />
                  {kpi.delta}
                </span>
                <span className="text-muted-foreground">{kpi.helper}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* 7-day covers chart + reservation timeline */}
      <section className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
          <h2 className="mb-1 text-sm font-semibold">Covers · last 7 days</h2>
          <p className="mb-5 text-xs text-muted-foreground">{COVERS_7_DAY.reduce((s, d) => s + d.covers, 0)} covers · 7-day rolling</p>
          <div className="flex items-end gap-2 h-40">
            {COVERS_7_DAY.map((d) => {
              const heightPct = (d.covers / maxCovers) * 100;
              return (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-md transition-all"
                      style={{
                        height: `${heightPct}%`,
                        background: "color-mix(in oklch, var(--brand-accent) 60%, transparent)",
                      }}
                      title={`${d.day}: ${d.covers} covers`}
                    />
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{d.day}</span>
                  <span className="text-[10px] text-foreground">{d.covers}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Tonight&apos;s reservations</h2>
            <Link href="/dashboard/reservations/" className="text-xs text-(--brand-accent-text) hover:text-(--brand-accent)">
              View floor plan →
            </Link>
          </div>
          <ul className="divide-y divide-white/6">
            {upcomingReservations.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{r.guest}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Party of {r.party} · {r.source} · {r.notes}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold">{r.time}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {r.tableId ?? "Walk-in"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Quick links */}
      <section aria-labelledby="quick-links" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
          <h2 id="quick-links" className="text-sm font-semibold">
            Jump to
          </h2>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map(({ label, href, description, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full items-start gap-3 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-4 transition-colors hover:border-(--border-strong)"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--brand-accent)/10 text-(--brand-accent)">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    {label}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs text-muted-foreground">{description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
