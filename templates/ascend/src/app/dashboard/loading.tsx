import { Skeleton } from "@/components/ui/skeleton";

/**
 * Ascend dashboard loading state — composes the Skeleton
 * primitive into a believable shape that mirrors `dashboard/page.tsx`:
 * page header (greeting + streak line), a 4-up KPI row (XP / streak /
 * courses / skills), then the two-column body — `Continue learning` +
 * `Recommended for you` course sections on the left, learner-progress
 * sidebar on the right.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`p-6 lg:p-8 max-w-[1200px]`) so the swap from loading to loaded is
 * layout-stable — no CLS. The dashboard chrome (sidebar + topbar) is
 * supplied by `dashboard/layout.tsx`'s `<DashboardShell>` so the
 * skeleton renders inside that shell automatically.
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
      className="p-6 lg:p-8 max-w-[1200px]"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Header — greeting + streak line */}
      <div className="mb-8 flex flex-col gap-3">
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      {/* KPI row — 4 stats (XP, streak, courses, skills) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-4"
          >
            <div className="mb-2 flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-7 w-16" />
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8 min-w-0">
          {/* Continue learning — heading + 2 course cards */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5"
                >
                  <Skeleton className="mb-4 h-32 w-full" />
                  <Skeleton className="mb-2 h-4 w-3/4" />
                  <Skeleton className="mb-4 h-3 w-1/2" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          </section>

          {/* Recommended — heading + 3 course cards */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-16" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5"
                >
                  <Skeleton className="mb-4 h-28 w-full" />
                  <Skeleton className="mb-2 h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar — learner progress */}
        <aside>
          <Skeleton className="mb-4 h-5 w-32" />
          <div className="space-y-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5">
            <Skeleton className="h-24 w-full" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
