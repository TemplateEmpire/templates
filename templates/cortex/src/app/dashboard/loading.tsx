import { Skeleton } from "@/components/ui/skeleton";

/**
 * Cortex dashboard loading state — composes the Skeleton primitive into a
 * believable shape that mirrors `dashboard/page.tsx`: a heading block (title +
 * description + AI-disclosure line), the 5-tile `MetricsRow` (Total / Running /
 * Errors / Idle / Tokens used), then the 1/2/3-column `AgentCard` grid.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper (`p-6 flex flex-col
 * gap-6`) so the swap from loading to loaded is layout-stable — no CLS. The
 * `<DashboardShell>` ancestor in `dashboard/layout.tsx` supplies the sidebar +
 * header chrome, so no shell is rendered here.
 *
 * A single `role="status"` + `aria-label` on the outer wrapper is the load
 * announcement for assistive tech. Each `Skeleton` is decorative (`aria-hidden`)
 * so no live-region spam.
 *
 * Token note: Both `--border-subtle` and `--bg-surface` resolve under each
 * theme.
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="p-6 flex flex-col gap-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Page header — title + description + AI-disclosure line */}
      <div className="space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <Skeleton className="h-3 w-96 max-w-full" />
      </div>

      {/* 5-tile metrics row — mirrors MetricsRow grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-4"
          >
            <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>

      {/* Agent fleet grid — 1/2/3 cols, mirrors AgentCard shape */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            {/* Header: status dot + name/model + status badge */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>

            {/* Last action lines */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>

            {/* Success rate bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-10" />
              </div>
              <Skeleton className="h-1 w-full rounded-full" />
            </div>

            {/* Footer metrics row (tokens / runs / etc.) */}
            <div className="flex items-center justify-between border-t border-(--border-subtle) pt-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
