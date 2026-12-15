import { Skeleton } from "@/components/ui/skeleton";

/**
 * Locale dashboard loading state — composes the Skeleton primitive
 * into a believable shape that mirrors `dashboard/page.tsx`: welcome
 * header, 4-card KPI row, 30-day occupancy trend, then a 2-col grid
 * pairing the property-health rail with today's check-ins / check-outs.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`mx-auto flex max-w-7xl flex-col gap-8`) so the swap from loading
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
      className="mx-auto flex max-w-7xl flex-col gap-8"
    >
      {/* aria-label alone isn't reliably announced by every screen
          reader on a role="status" region (notably some VoiceOver
          versions). sr-only text is the announce-able payload;
          aria-label stays as the accessible name. Decorative Skeleton
          children remain aria-hidden. */}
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
            className="space-y-3 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-6">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-60 w-full" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex flex-col gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4"
              >
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <Skeleton className="h-5 w-20" />
          <div className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4">
            <Skeleton className="mb-3 h-4 w-28" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="mb-2 flex items-center justify-between gap-2">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4">
            <Skeleton className="mb-3 h-4 w-28" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="mb-2 flex items-center justify-between gap-2">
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
    </div>
  );
}
