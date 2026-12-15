import { Skeleton } from "@/components/ui/skeleton";

/**
 * Dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: page
 * header, 4-card stat row, primary chart, then a paired secondary
 * chart + activity list.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`mx-auto flex max-w-6xl flex-col gap-8`) so the swap from loading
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
      className="mx-auto flex max-w-6xl flex-col gap-8"
    >
      <span className="sr-only">Loading dashboard…</span>
      <header className="flex flex-col gap-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-8 w-28" />
        </div>
        <Skeleton className="h-64 w-full" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6">
          <Skeleton className="mb-6 h-5 w-32" />
          <Skeleton className="h-48 w-full" />
        </div>
        <div className="space-y-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6">
          <Skeleton className="mb-4 h-5 w-36" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
