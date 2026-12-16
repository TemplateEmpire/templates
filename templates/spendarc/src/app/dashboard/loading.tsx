import { Skeleton } from "@/components/ui/skeleton";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * SpendArc dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: savings
 * banner, KPI grid (4 cards), spend-trend sparkline card, recent-
 * transactions list, and the paired donut + cash-flow-forecast row.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`space-y-6`) so the swap from loading to loaded is layout-stable —
 * no CLS. The skeleton is rendered INSIDE `<DashboardShell>` so the
 * sidebar/header chrome stays mounted during the load (this kit puts
 * the shell inside `page.tsx`, not the route `layout.tsx`).
 *
 * A single `role="status"` + `aria-label` on the content wrapper is
 * the load announcement for assistive tech. Each `Skeleton` is
 * decorative (`aria-hidden`) so no live-region spam.
 *
 * Token note: SpendArc doesn't ship `--border-subtle`; the kit-local
 * `--border` token is the correct equivalent. `--bg-surface` and
 * `--brand-accent` are both present (the shimmer in globals.css
 * relies on them).
 */
export default function DashboardLoading() {
  return (
    <DashboardShell>
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading dashboard"
        className="space-y-6"
      >
        <span className="sr-only">Loading dashboard…</span>
        {/* Header */}
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        {/* Savings banner */}
        <div className="flex items-center gap-4 rounded-xl border border-(--border) bg-(--bg-surface) px-5 py-4">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-56" />
            <Skeleton className="h-7 w-32" />
          </div>
          <div className="ml-auto hidden space-y-2 text-right sm:block">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="space-y-3 rounded-lg border border-(--border) bg-(--bg-surface) p-5"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-4 rounded" />
              </div>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>

        {/* Spend trend card */}
        <div className="rounded-lg border border-(--border) bg-(--bg-surface) p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-5 w-28" />
            </div>
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-28 w-full" />
        </div>

        {/* Recent transactions */}
        <div className="rounded-lg border border-(--border) bg-(--bg-surface) p-5">
          <Skeleton className="mb-4 h-5 w-40" />
          <div className="space-y-0">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between border-b border-(--border)/50 py-3 last:border-0"
              >
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut + Cash Flow Forecast */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Spend by Category Donut */}
          <div className="rounded-lg border border-(--border) bg-(--bg-surface) p-5">
            <Skeleton className="mb-4 h-4 w-36" />
            <div className="flex items-center gap-6">
              <Skeleton className="h-32 w-32 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="ml-auto h-3 w-12" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cash Flow Forecast */}
          <div className="rounded-lg border border-(--border) bg-(--bg-surface) p-5">
            <Skeleton className="mb-4 h-4 w-40" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
