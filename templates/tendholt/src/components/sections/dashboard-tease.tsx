/*
 * DEMO_CONTENT
 * Dashboard tease section — three-pane static preview of the kit's strongest
 * asset (the dashboard), surfaced on the homepage between Testimonials and
 * PricingPreview. Without this, a developer evaluating the demo never sees the
 * dashboard unless they click through /login.
 *
 * - demo: CTA -> "Live Demo" -> /dashboard/
 * - non-demo: CTA -> "Book a demo" -> /contact/
 *
 * All three panes are static SVG / CSS mini-visualisations of real dashboard
 * surfaces (calendar week, client profile with loyalty badge, revenue chart). No
 * external images, so the section adds zero network cost and zero LCP risk.
 */
import Link from "next/link";
import { ArrowRight, Calendar, BarChart3, User } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/* Calendar week — 7 columns, 8 hour rows, a few coloured booking blocks */
function CalendarPane() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // (dayIndex, startRow, span, accent)
  const bookings: Array<[number, number, number, "accent" | "muted"]> = [
    [0, 1, 2, "accent"],
    [1, 3, 1, "muted"],
    [2, 2, 2, "accent"],
    [3, 4, 1, "muted"],
    [3, 6, 2, "accent"],
    [4, 1, 1, "muted"],
    [4, 3, 2, "accent"],
  ];
  return (
    <div className="flex h-full flex-col rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5 shadow-[var(--card-shadow)]">
      <div className="mb-3 flex items-center gap-2">
        <Calendar className="h-4 w-4 text-(--brand-accent-text)" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
          Week view
        </span>
      </div>
      <div className="relative grid flex-1 grid-cols-7 gap-1" aria-hidden="true">
        {days.map((d) => (
          <div key={d} className="flex flex-col gap-1">
            <span className="text-center text-[10px] font-medium text-(--text-tertiary)">{d}</span>
            <div className="relative grid h-32 grid-rows-8 gap-0.5">
              {Array.from({ length: 8 }).map((_, r) => (
                <div key={r} className="rounded-sm border-t border-tint/5" />
              ))}
            </div>
          </div>
        ))}
        {bookings.map(([col, startRow, span, variant], i) => (
          <div
            key={i}
            className={`absolute rounded text-[8px] font-semibold leading-none ${
              variant === "accent"
                ? "bg-(--brand-accent)/30 text-(--brand-accent-text)"
                : "bg-tint/15 text-(--text-secondary)"
            }`}
            style={{
              left: `calc(${(col / 7) * 100}% + 1px)`,
              top: `calc(20px + ${((startRow - 1) / 8) * 128}px + ${(startRow - 1) * 2}px)`,
              width: `calc(${100 / 7}% - 4px)`,
              height: `calc(${(span / 8) * 128}px - 2px)`,
            }}
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-(--text-tertiary)">
        Drag, reschedule, and block time without leaving the calendar.
      </p>
    </div>
  );
}

/* Client profile — avatar + name + visit dots + loyalty badge */
function ClientPane() {
  const visits = Array.from({ length: 12 }, (_, i) => i < 8);
  return (
    <div className="flex h-full flex-col rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5 shadow-[var(--card-shadow)]">
      <div className="mb-3 flex items-center gap-2">
        <User className="h-4 w-4 text-(--brand-accent-text)" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
          Client profile
        </span>
      </div>
      <div className="mb-4 flex items-center gap-3">
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--brand-accent) text-sm font-bold text-(--on-accent)"
        >
          SC
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-(--text-primary)">Sarah Chen</p>
          <p className="truncate text-xs text-(--text-tertiary)">Regular · joined Mar 2024</p>
        </div>
        <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-(--badge-gold)">
          Gold
        </span>
      </div>
      <div className="mb-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">
            Visit history
          </span>
          <span className="text-[10px] tabular-nums text-(--text-secondary)">8 / 12</span>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {visits.map((v, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-sm ${v ? "bg-(--brand-accent)" : "bg-tint/10"}`}
            />
          ))}
        </div>
      </div>
      <ul className="space-y-1.5 text-[11px] text-(--text-secondary)">
        <li className="flex justify-between"><span>Lifetime spend</span><span className="tabular-nums text-(--text-primary)">£1,240</span></li>
        <li className="flex justify-between"><span>Last visit</span><span className="text-(--text-primary)">3 days ago</span></li>
        <li className="flex justify-between"><span>Next booking</span><span className="text-(--text-primary)">Fri, 9 am</span></li>
      </ul>
      <p className="mt-auto pt-3 text-xs text-(--text-tertiary)">
        Visit history, loyalty tier, and notes, at a glance.
      </p>
    </div>
  );
}

/* Revenue chart — 7 bars with brand-accent gradient */
function RevenuePane() {
  // Sunday → Saturday, normalised to 0-1
  const values = [0.32, 0.58, 0.41, 0.71, 0.86, 0.62, 0.94];
  return (
    <div className="flex h-full flex-col rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5 shadow-[var(--card-shadow)]">
      <div className="mb-3 flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-(--brand-accent-text)" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
          Revenue · last 7 days
        </span>
      </div>
      <div className="mb-2 flex items-baseline gap-2">
        <span className="font-display text-2xl font-bold text-(--text-primary) tabular-nums">£3,840</span>
        <span className="text-xs font-medium text-(--severity-success)">+18.2%</span>
      </div>
      <div className="flex min-h-32 flex-1 gap-2 pt-3" aria-hidden="true">
        {values.map((v, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1.5">
            <div
              className="w-full rounded-t bg-gradient-to-b from-(--brand-accent) to-(--brand-accent)/40"
              style={{ height: `${Math.round(v * 104)}px` }}
            />
            <span className="text-[9px] font-medium text-(--text-tertiary)">
              {["S", "M", "T", "W", "T", "F", "S"][i]}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-(--text-tertiary)">
        Stripe-synced revenue, tips, and refunds. No spreadsheet needed.
      </p>
    </div>
  );
}

export function DashboardTease() {
  return (
    <section
      className="page-section relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 9rem)", paddingBottom: "clamp(4rem, 8vh, 9rem)" }}
      aria-labelledby="dashboard-tease-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Inside {SITE_CONFIG.name}
          </p>
          <h2
            id="dashboard-tease-heading"
            className="mb-4 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl"
          >
            Built for the way you work
          </h2>
          <p className="text-lg text-(--text-secondary)">
            Calendar, client profiles, and revenue at a glance. No tab-hopping, no spreadsheets.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <CalendarPane />
          <ClientPane />
          <RevenuePane />
        </div>

        <div className="mt-10 flex justify-center">
          {IS_DEMO ? (
            <Link
              href="/dashboard/"
              className="inline-flex items-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 px-6 py-3 text-sm font-semibold text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/15"
            >
              Open the live dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 rounded-xl border border-tint/10 bg-(--bg-elevated) px-6 py-3 text-sm font-semibold text-(--text-primary) transition-colors hover:border-(--brand-accent)/40"
            >
              Book a guided walkthrough
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
