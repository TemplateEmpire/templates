import { Skeleton } from "@/components/ui/skeleton";

/**
 * Leasemoor — Dashboard loading state.
 *
 * Mirrors `dashboard/page.tsx`: header (kicker + 4-card KPI grid), then
 * an `xl:grid-cols-3` pair (Team performance / agent leaderboard at 2-col
 * span + Today's showings at 1-col), then a full-width Recent leads
 * panel with avatar rows.
 *
 * `DashboardShell` is rendered by `page.tsx` (not the layout), so it
 * unmounts during suspense and remounts when the page resolves. This
 * loading state therefore supplies its own outer `p-4 sm:p-6` to match
 * the shell's `<main>` padding — keeping the swap layout-stable.
 *
 * A single `role="status"` + `aria-label` on the outer wrapper is the
 * load announcement for assistive tech; each `Skeleton` is decorative
 * (`aria-hidden`) so no live-region spam.
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="p-4 sm:p-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Header — kicker / disclaimer line */}
      <Skeleton className="mb-4 h-3 w-72" />

      {/* KPI grid — 4 cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4 rounded" />
            </div>
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </section>

      {/* Main grid — Team performance (2/3) + Today's showings (1/3) */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Team performance — agent leaderboard */}
        <section className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-4 w-4 rounded" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        </section>

        {/* Today's showings */}
        <section className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-10 w-12 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent leads — full-width list */}
      <section className="mt-6 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-lg border border-(--border-subtle) p-3"
            >
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/5" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
