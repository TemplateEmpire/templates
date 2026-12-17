import { Skeleton } from "@/components/ui/skeleton";

/**
 * Casewold dashboard loading state — composes the Skeleton
 * primitive into a believable shape that mirrors `dashboard/page.tsx`:
 * page header, 4-card KPI row, then a paired 2-col deadlines list +
 * 1-col activity feed, then the matter-pipeline section.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`flex flex-col gap-8`) so the swap from loading to loaded is
 * layout-stable — no CLS. The `<main>` ancestor in
 * `dashboard/layout.tsx` already supplies `p-4 md:p-6` padding plus the
 * `DashboardPageReveal` / `DashboardTransition` wrappers, so no
 * additional padding is set here.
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
      className="flex flex-col gap-8"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Page header */}
      <header className="flex flex-col gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </header>

      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-4 rounded-sm" />
            </div>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </section>

      {/* Main content grid: deadlines (2 cols) + activity feed (1 col) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming deadlines */}
        <section className="lg:col-span-2 rounded-xl border border-(--border-subtle) bg-(--bg-elevated)">
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-4 py-3 sm:px-6 sm:py-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="divide-y divide-(--border-subtle)">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4"
              >
                <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <div className="hidden sm:flex items-center gap-3 shrink-0">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-8" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Activity feed */}
        <section className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated)">
          <div className="border-b border-(--border-subtle) px-4 py-3 sm:px-6 sm:py-4">
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex flex-col divide-y divide-(--border-subtle)">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-4 py-3 sm:px-6 sm:py-4"
              >
                <Skeleton className="mt-0.5 h-6 w-6 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Skeleton className="h-3 w-10 shrink-0" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Matter pipeline */}
      <section className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="mb-4 flex flex-wrap gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-2 w-2 rounded-full" />
              <Skeleton className="h-4 w-6" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </section>
    </div>
  );
}
