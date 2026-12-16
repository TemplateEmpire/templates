import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Orbit dashboard loading state — composes the Skeleton primitive into a
 * believable shape that mirrors `app/page.tsx`: page header (title +
 * sprint range), 4-card sprint KPI row, then a 1/3-2 split — compact
 * kanban (active work) on the left, recent-activity feed + team
 * workload chart on the right.
 *
 * Orbit's `app/layout.tsx` is a passthrough — `<AppShell>` wraps inside
 * `page.tsx`, not the layout — so this loading state must also render
 * `<AppShell>` itself or the header/sidebar chrome would vanish during
 * the Suspense boundary. The inner wrapper mirrors `page.tsx`'s exact
 * wrapper (`p-5 md:p-7 max-w-[1400px] mx-auto`) so the swap from
 * loading to loaded is layout-stable — no CLS.
 *
 * Borders match the dashboard's `--border-default` token (not
 * `--border-subtle`) so the load-to-loaded swap is visually invisible —
 * exact panel chrome carries through unchanged.
 *
 * A single `role="status"` + `aria-label` on the outer content wrapper
 * is the load announcement for assistive tech. Each `Skeleton` is
 * decorative (`aria-hidden`) so no live-region spam.
 */
export default function DashboardLoading() {
  return (
    <AppShell>
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading dashboard"
        className="p-5 md:p-7 max-w-[1400px] mx-auto"
      >
        <span className="sr-only">Loading dashboard…</span>
        {/* Page header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-3 w-64" />
        </div>

        {/* KPI row */}
        <div className="mb-7 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Active work — compact kanban (in-progress + in-review) */}
          <div className="xl:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, col) => (
                <div
                  key={col}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex items-center justify-between mb-4">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-6 rounded-full" />
                  </div>
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, card) => (
                      <div
                        key={card}
                        className="rounded-lg border border-[var(--border-default)] p-3 space-y-2"
                      >
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                        <div className="flex items-center justify-between pt-1">
                          <Skeleton className="h-4 w-12 rounded-md" />
                          <Skeleton className="h-5 w-5 rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — activity feed + workload */}
          <div className="flex flex-col gap-5">
            {/* Recent activity */}
            <div>
              <Skeleton className="h-4 w-28 mb-3" />
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-7 w-7 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-3 w-10" />
                  </div>
                ))}
              </div>
            </div>

            {/* Team workload */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-14" />
              </div>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-6 w-6 rounded-full" />
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-2 flex-1 rounded-full" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
