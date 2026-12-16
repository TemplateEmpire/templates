import { Skeleton } from "@/components/ui/skeleton";

/**
 * TerraLedger Terra Climatetech dashboard loading state — composes the Skeleton
 * primitive into a believable shape that mirrors the climate-data
 * surface rendered by `dashboard/page.tsx`:
 *
 *   1. DemoNotice strip (illustrative-data banner)
 *   2. 4-card KPI grid (Total + Scope 1 / 2 / 3 emissions)
 *   3. Two-column pair: Reduction Progress (radial + counter) +
 *      YoY Emissions Waterfall (FY 2023 baseline → FY 2024 reductions)
 *   4. Full-width Emissions Trend chart
 *   5. Full-width Top Emission Sources bar list
 *   6. Full-width Industry Benchmark comparison
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`space-y-6`) so the swap from loading → loaded is layout-stable —
 * no CLS. The `<main>` ancestor in `dashboard/layout.tsx` already
 * supplies its padding via `DashboardShell`, so no additional padding
 * is set here.
 *
 * A single `role="status"` + `aria-label` on the outer wrapper is the
 * load announcement for assistive tech. Each `Skeleton` is decorative
 * (`aria-hidden`) so no live-region spam.
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="space-y-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* DemoNotice strip */}
      <div className="rounded-lg border border-border bg-card p-4">
        <Skeleton className="h-3 w-3/4 max-w-md" />
      </div>

      {/* KPI cards (4) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-lg border border-border bg-card p-5"
          >
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>

      {/* Reduction Progress + YoY Waterfall pair */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reduction Progress card (radial ring + counter + bar) */}
        <div className="rounded-lg border border-border bg-card p-6">
          <Skeleton className="mb-5 h-3 w-40" />
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <Skeleton className="h-44 w-44 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-3">
              <Skeleton className="h-3 w-44" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="mt-2 h-2 w-full rounded-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>

        {/* YoY Waterfall card */}
        <div className="flex flex-col rounded-lg border border-border bg-card p-6">
          <Skeleton className="mb-4 h-3 w-48" />
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-3 w-28 shrink-0" />
                <Skeleton className="h-6 flex-1 rounded" />
              </div>
            ))}
          </div>
          <div className="mt-auto grid grid-cols-3 gap-4 pt-4 border-t border-border">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emissions Trend chart (full width) */}
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="mb-4 space-y-2">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
        <div className="mb-4 flex items-center gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-20" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>

      {/* Top Emission Sources (full width bar list) */}
      <div className="rounded-lg border border-border bg-card p-6">
        <Skeleton className="mb-5 h-3 w-48" />
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-end justify-between gap-2">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Industry Benchmark (full width) */}
      <div className="rounded-lg border border-border bg-card p-6">
        <Skeleton className="mb-5 h-3 w-72 max-w-full" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-3 w-36" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
          <Skeleton className="h-3 w-3/4 max-w-md" />
        </div>
      </div>
    </div>
  );
}
