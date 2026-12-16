/* DEMO_CONTENT
 * Casewold — Conflict Check page.
 * Search parties by name to surface any existing matter relationships.
 * Replace demo results with your real conflict-check data source.
 */
"use client";

import { useState } from "react";
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  TrendingUp,
} from "lucide-react";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { CONTACTS } from "@/lib/dashboard-data";

type ConflictStatus = "Clear" | "Conflict" | "Review";

interface ConflictResult {
  party: string;
  relation: string;
  matter: string;
  status: ConflictStatus;
}

interface RecentCheck {
  id: string;
  party: string;
  matterContext: string;
  date: string;
  result: ConflictStatus;
  checkedBy: string;
}

interface WatchlistEntry {
  party: string;
  reason: string;
  matterCount: number;
  lastTriggered: string;
}

const DEMO_RESULTS: ConflictResult[] = [
  { party: "Meridian Corp", relation: "Adverse party", matter: "Harrison v. Meridian Corp", status: "Conflict" },
  { party: "Blackwood Industries", relation: "Corporate affiliate", matter: "Blackwood Merger: NDA", status: "Review" },
  { party: "Nguyen Holdings Ltd", relation: "Current client", matter: "Nguyen IP Portfolio", status: "Conflict" },
];

/* [DEMO_CONTENT: replace with your firm's actual conflict-check history] */
const RECENT_CHECKS: RecentCheck[] = [
  { id: "rc1", party: "Atlas Construction Ltd", matterContext: "Sinclair Employment intake", date: "Today, 10:42", result: "Clear", checkedBy: "P. Sharma" },
  { id: "rc2", party: "Meridian Corp", matterContext: "Harrison v. Meridian Corp", date: "Today, 09:15", result: "Conflict", checkedBy: "J. Okafor" },
  { id: "rc3", party: "Blackwood Capital Group", matterContext: "Blackwood Merger: NDA", date: "Yesterday, 16:30", result: "Review", checkedBy: "N. Christodoulou" },
  { id: "rc4", party: "Whitmore Estates LLC", matterContext: "Park Conveyance intake", date: "Yesterday, 14:08", result: "Clear", checkedBy: "T. Whitfield" },
  { id: "rc5", party: "Holloway Family Trust", matterContext: "Estate of R. Holloway", date: "2 May, 11:20", result: "Clear", checkedBy: "P. Sharma" },
  { id: "rc6", party: "Nguyen Innovations Ltd", matterContext: "Nguyen IP Portfolio", date: "2 May, 09:48", result: "Clear", checkedBy: "J. Okafor" },
];

const WATCHLIST: WatchlistEntry[] = [
  { party: "Meridian Corp", reason: "Active adverse party: litigation", matterCount: 1, lastTriggered: "Today" },
  { party: "Crestwood Group plc", reason: "Former client: 2-year cooldown", matterCount: 3, lastTriggered: "12 Apr" },
  { party: "Sterling Mutual", reason: "Insurance carrier: frequent counterparty", matterCount: 5, lastTriggered: "28 Mar" },
  { party: "Vance Trustees Ltd", reason: "Co-defendant in pending matter", matterCount: 2, lastTriggered: "20 Mar" },
];

const STATUS_CONFIG: Record<ConflictStatus, {
  icon: typeof CheckCircle2;
  text: string;
  bg: string;
  border: string;
}> = {
  Clear: {
    icon: CheckCircle2,
    text: "text-[var(--severity-success)]",
    bg: "bg-[color-mix(in_srgb,var(--severity-success)_10%,transparent)]",
    border: "border-[color-mix(in_srgb,var(--severity-success)_25%,transparent)]",
  },
  Review: {
    icon: AlertTriangle,
    text: "text-[var(--severity-warning)]",
    bg: "bg-[color-mix(in_srgb,var(--severity-warning)_10%,transparent)]",
    border: "border-[color-mix(in_srgb,var(--severity-warning)_25%,transparent)]",
  },
  Conflict: {
    icon: AlertTriangle,
    text: "text-[var(--severity-error)]",
    bg: "bg-[color-mix(in_srgb,var(--severity-error)_10%,transparent)]",
    border: "border-[color-mix(in_srgb,var(--severity-error)_25%,transparent)]",
  },
};

// KPIs derived from RECENT_CHECKS
const checksThisMonth = 47;
const conflictsFound = RECENT_CHECKS.filter((c) => c.result === "Conflict").length + 2;
const clearedCount = RECENT_CHECKS.filter((c) => c.result === "Clear").length + 38;
const underReview = RECENT_CHECKS.filter((c) => c.result === "Review").length + 1;

export default function ConflictsPage() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);

  const results = searched && query.trim()
    ? DEMO_RESULTS.filter((r) =>
        r.party.toLowerCase().includes(query.toLowerCase()) ||
        r.matter.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const clientNames = CONTACTS.map((c) => c.name);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Compliance</p>
        <h1 className="text-2xl font-semibold tracking-tight">Conflict Check</h1>
        <p className="text-sm text-muted-foreground">
          Search parties before opening a matter. Surface client, adverse, and affiliate relationships.
        </p>
      </header>

      {/* KPI strip */}
      <section aria-label="Conflict check metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Checks this month", value: checksThisMonth, icon: TrendingUp, color: "text-(--brand-accent-text)" },
          { label: "Conflicts found", value: conflictsFound, icon: AlertTriangle, color: "text-[var(--severity-error)]" },
          { label: "Cleared", value: clearedCount, icon: CheckCircle2, color: "text-[var(--severity-success)]" },
          { label: "Under review", value: underReview, icon: Eye, color: "text-[var(--severity-warning)]" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
              <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
            </div>
            <p className={`text-3xl font-semibold tracking-tight tabular-nums ${color}`}>
              <AnimatedCounter value={value} duration={1500} />
            </p>
          </div>
        ))}
      </section>

      {/* Search panel */}
      <section className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
        <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Run a check</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); setSearched(true); }}
          className="flex gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSearched(false); }}
              placeholder="Party name, company, or matter reference…"
              aria-label="Search parties for conflict check"
              className="w-full rounded-xl border border-tint/10 bg-(--bg-deep) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-(--brand-accent-hover)"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Check
          </button>
        </form>

        {/* Quick-pick current clients */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-(--text-tertiary) uppercase tracking-wider">Current clients</p>
          <div className="flex flex-wrap gap-2">
            {clientNames.slice(0, 6).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => { setQuery(name); setSearched(false); }}
                className="rounded-lg border border-tint/8 bg-(--bg-deep) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--brand-accent)/30 hover:text-(--text-primary)"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {searched && (
          <div aria-live="polite" aria-atomic="true" className="mt-6 rounded-xl border border-tint/8 bg-(--bg-deep) overflow-hidden">
            <div className="border-b border-tint/8 px-5 py-3">
              <h3 className="text-sm font-semibold text-(--text-primary)">
                {results.length === 0
                  ? `No conflicts found for "${query}"`
                  : `${results.length} relationship${results.length !== 1 ? "s" : ""} found for "${query}"`}
              </h3>
            </div>
            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-[var(--severity-success)]" aria-hidden="true" />
                <p className="text-sm font-medium text-(--text-primary)">No conflicts found</p>
                <p className="text-xs text-(--text-tertiary)">This party has no existing relationships in your matter database.</p>
              </div>
            ) : (
              <div className="divide-y divide-tint/8">
                {results.map((r) => {
                  const cfg = STATUS_CONFIG[r.status];
                  const Icon = cfg.icon;
                  return (
                    <div key={`${r.party}-${r.matter}`} className="flex items-center gap-4 px-5 py-4">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
                        <Icon className={`h-4 w-4 ${cfg.text}`} aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-(--text-primary)">{r.party}</p>
                        <p className="text-xs text-(--text-tertiary)">{r.relation} · {r.matter}</p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                        {r.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Two-column: Recent checks + Watchlist */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent conflict checks */}
        <section
          aria-labelledby="recent-checks-heading"
          className="lg:col-span-2 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-6 py-4">
            <h2 id="recent-checks-heading" className="text-sm font-semibold">Recent Checks</h2>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <div className="divide-y divide-(--border-subtle)">
            {RECENT_CHECKS.map((check) => {
              const cfg = STATUS_CONFIG[check.result];
              const Icon = cfg.icon;
              return (
                <div key={check.id} className="flex items-center gap-4 px-6 py-4 hover:bg-tint/3 transition-colors">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
                    <Icon className={`h-3.5 w-3.5 ${cfg.text}`} aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-(--text-primary) truncate">{check.party}</p>
                    <p className="text-xs text-muted-foreground truncate">{check.matterContext}</p>
                  </div>
                  <div className="hidden shrink-0 text-right md:block">
                    <p className="text-xs text-(--text-tertiary)">{check.checkedBy}</p>
                    <p className="text-[10px] text-(--text-tertiary)">{check.date}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                    {check.result}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Watchlist */}
        <section
          aria-labelledby="watchlist-heading"
          className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-6 py-4">
            <div className="flex items-center gap-2">
              <Eye className="h-3.5 w-3.5 text-(--brand-accent-text)" aria-hidden="true" />
              <h2 id="watchlist-heading" className="text-sm font-semibold">Watchlist</h2>
            </div>
            <span className="rounded-full border border-tint/10 bg-tint/5 px-2 py-0.5 text-[10px] text-(--text-tertiary) tabular-nums">
              {WATCHLIST.length}
            </span>
          </div>
          <div className="divide-y divide-(--border-subtle)">
            {WATCHLIST.map((entry) => (
              <div key={entry.party} className="px-6 py-4 hover:bg-tint/3 transition-colors">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-(--text-primary)">{entry.party}</p>
                  <span className="shrink-0 text-[10px] text-(--text-tertiary) tabular-nums">{entry.matterCount}</span>
                </div>
                <p className="mb-1.5 text-xs text-muted-foreground italic leading-snug">{entry.reason}</p>
                <div className="flex items-center gap-1 text-[10px] text-(--text-tertiary)">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Last triggered {entry.lastTriggered}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
