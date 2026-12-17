import { Skeleton } from "@/components/ui/skeleton";

/**
 * Noir dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: store
 * management eyebrow + display title, 4-card stat row (cut-panel),
 * then a recent-orders table panel.
 *
 * The outer wrapper mirrors `page.tsx`'s `section-frame` + max-w-7xl
 * container so the swap from loading to loaded is layout-stable —
 * no CLS. The `<main>` ancestor in `dashboard/layout.tsx` supplies
 * `flex-1 overflow-y-auto`; this composition supplies its own padding.
 *
 * A single `role="status"` + `aria-label` on the outer wrapper is the
 * load announcement for assistive tech. Each `Skeleton` is decorative
 * (`aria-hidden`) so no live-region spam.
 */
export default function DashboardLoading() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="section-frame"
    >
      <span className="sr-only">Loading dashboard…</span>
      <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <div className="mb-8 space-y-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-10 w-72 max-w-full" />
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="cut-panel space-y-3 p-5">
              <Skeleton className="h-3 w-24" />
              <div className="flex items-end gap-3">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-3 w-12" />
              </div>
            </div>
          ))}
        </div>

        <div className="cut-panel overflow-hidden">
          <div className="border-b border-(--border-primary) px-5 py-4">
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="divide-y divide-(--border-primary)">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-2 items-center gap-4 px-5 py-4 sm:grid-cols-5"
              >
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="hidden h-3 w-40 sm:block" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
