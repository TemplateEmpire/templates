import { Skeleton } from "@/components/ui/skeleton";

/**
 * Rift dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: page
 * header, 4-card KPI strip, paired 30-day activity chart + featured
 * tournament bracket card, then paired live-matches + recent-results
 * lists.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`mx-auto flex max-w-7xl flex-col gap-6`) so the swap from loading
 * to loaded is layout-stable — no CLS. The `<main>` ancestor in
 * `dashboard/layout.tsx` already supplies `p-6` padding, so no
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
      className="mx-auto flex max-w-7xl flex-col gap-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Header */}
      <header className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-4 w-[28rem] max-w-full" />
      </header>

      {/* KPI strip — 4 cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-8 w-28" />
            <Skeleton className="mt-2 h-3 w-16" />
          </div>
        ))}
      </section>

      {/* Activity chart (2/3) + featured tournament bracket card (1/3) */}
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <section className="col-span-1 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="mb-4 h-3 w-64 max-w-full" />
          <Skeleton className="h-36 w-full" />
        </section>

        <section className="flex flex-col rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5">
          <div className="mb-2 flex items-center gap-2">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="mb-1 h-5 w-48" />
          <Skeleton className="mb-4 h-3 w-40" />
          <div className="mb-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-(--border-subtle) bg-(--bg-deep) px-3 py-2">
              <Skeleton className="mb-1 h-3 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
            <div className="rounded-lg border border-(--border-subtle) bg-(--bg-deep) px-3 py-2">
              <Skeleton className="mb-1 h-3 w-12" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
          <Skeleton className="mt-auto h-10 w-full rounded-xl" />
        </section>
      </div>

      {/* Live matches + recent results */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {Array.from({ length: 2 }).map((_, panel) => (
          <section
            key={panel}
            className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
            <ul className="flex flex-col gap-2">
              {Array.from({ length: panel === 0 ? 3 : 4 }).map((_, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-deep) px-3 py-2.5"
                >
                  <Skeleton className="h-3 w-10" />
                  <Skeleton className="h-4 w-6" />
                  <Skeleton className="h-3 w-6" />
                  <Skeleton className="h-4 w-6" />
                  <Skeleton className="h-3 w-10" />
                  <Skeleton className="ml-auto h-3 w-12" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
