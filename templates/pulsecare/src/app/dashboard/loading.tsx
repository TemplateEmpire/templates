import { Skeleton } from "@/components/ui/skeleton";

/**
 * PulseCare dashboard loading state — composes the Skeleton
 * primitive into a believable shape that mirrors what `dashboard/page.tsx`
 * renders INSIDE its `<DashboardShell>`: welcome header, 5-card KPI row
 * (`grid-cols-2 lg:grid-cols-5`), patient-volume sparkline card, quick
 * actions row, then a 3-column secondary grid (recent activity / today's
 * schedule / clinical alerts).
 *
 * NOTE: PulseCare's `<DashboardShell>` (sidebar + header chrome) lives inside
 * `page.tsx` rather than `dashboard/layout.tsx`. The layout is just
 * `<MotionScope>{children}</MotionScope>` with zero padding, so this
 * loading state renders bare — there's an unavoidable chrome flash on
 * initial dashboard nav. We add `p-4 lg:p-6` here to match the padding
 * the real `<main>` inside `DashboardShell` applies to its children,
 * keeping the content offset stable across the swap.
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
      className="space-y-8 p-4 lg:p-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Welcome header (h2 + lede) */}
      <header className="space-y-2">
        <Skeleton className="h-7 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </header>

      {/* KPI row — 5 cards on lg, 2 on mobile (mirrors page.tsx) */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-5 rounded" />
            </div>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </section>

      {/* Patient Volume sparkline card */}
      <section className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-52 w-full" />
      </section>

      {/* Quick actions row */}
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-11 w-40 rounded-lg" />
        <Skeleton className="h-11 w-44 rounded-lg" />
        <Skeleton className="h-11 w-40 rounded-lg" />
      </div>

      {/* Three-column secondary grid (recent activity / schedule / alerts) */}
      <section className="grid lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, col) => (
          <div
            key={col}
            className="flex flex-col rounded-xl border border-(--border-subtle) bg-(--bg-elevated)"
          >
            <div className="flex items-center justify-between border-b border-(--border-subtle) p-5">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
            <ul className="flex-1 divide-y divide-(--border-subtle)">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="flex items-start gap-3 px-5 py-3.5">
                  <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
