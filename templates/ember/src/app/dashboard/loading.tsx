import { Skeleton } from "@/components/ui/skeleton";

/**
 * Ember dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: a
 * full-width AI Insight Banner, then a 12-col asymmetrical bento with
 * a primary System Velocity chart (8/12), a 2×2 KPI matrix (4/12), a
 * Predictive Event Stream (8/12) and a Command Center column (4/12).
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`space-y-6 md:space-y-8`) so the swap from loading to loaded is
 * layout-stable — no CLS. The `<main>` ancestor in `DashboardShell`
 * already supplies `p-4 md:p-6` padding, so no additional padding is
 * set here.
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
      className="space-y-6 md:space-y-8"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* AI Insight Banner — full width */}
      <Skeleton className="h-24 w-full rounded-2xl" />

      {/* Asymmetrical Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Stage: System Velocity chart (8/12) */}
        <div className="col-span-1 md:col-span-8 rounded-2xl bg-(--card) border border-(--border-subtle) p-6 md:p-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <Skeleton className="h-9 w-44 rounded-lg" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>

        {/* Sub Grid: KPI Matrix 2×2 (4/12) */}
        <div className="col-span-1 md:col-span-4 grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl bg-(--card) border border-(--border-subtle) p-5 space-y-6"
            >
              <div className="flex items-start justify-between">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-5 w-12 rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-24" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Stage: Predictive Event Stream (8/12) */}
        <div className="col-span-1 md:col-span-8 rounded-2xl bg-(--card) border border-(--border-subtle) p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4 p-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-3 w-2/5" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="h-3 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Command Center column (4/12) */}
        <div className="col-span-1 md:col-span-4 rounded-2xl bg-(--card) border border-(--border-subtle) p-6 md:p-8 flex flex-col">
          <div className="space-y-2 mb-8">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          <div className="space-y-3 flex-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-(--border-subtle) space-y-3">
            <div className="flex justify-between items-center">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
