import { Skeleton } from "@/components/ui/skeleton";

/**
 * Tendholt dashboard loading state — composes the Skeleton primitive into
 * a believable shape that mirrors `dashboard/page.tsx`: page header
 * (eyebrow + greeting + subtitle), 4-card stat row, then a paired
 * revenue chart (lg:col-span-3) + upcoming bookings list (lg:col-span-2)
 * on a 5-column grid.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`mx-auto flex max-w-6xl flex-col gap-8`) so the swap from loading
 * to loaded is layout-stable — no CLS. The `<main>` ancestor in
 * `dashboard/layout.tsx` already supplies `p-6` padding, so no
 * additional padding is set here. Card chrome uses the same
 * `border-tint/8 bg-(--bg-elevated) rounded-xl p-5/6` tokens as the
 * live page so the swap is pixel-stable.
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
      className="mx-auto flex max-w-6xl flex-col gap-8"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Header — eyebrow + greeting + subtitle */}
      <header className="flex flex-col gap-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </header>

      {/* Stat tiles — 4 cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-tint/8 bg-(--bg-elevated) p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-4 rounded" />
            </div>
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </section>

      {/* Revenue chart + upcoming bookings — 5-col grid */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Revenue chart — col-span-3 */}
        <section className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-48 w-full" />
        </section>

        {/* Upcoming bookings — col-span-2 */}
        <section className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <ul className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-start gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
