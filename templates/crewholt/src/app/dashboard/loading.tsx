import { Skeleton } from "@/components/ui/skeleton";

/**
 * Crewholt — People Dashboard loading state.
 *
 * Mirrors `dashboard/page.tsx`: header (title + subtitle), 4-card KPI
 * grid (`grid-cols-2 lg:grid-cols-4`), then a 2-col panel pair (Recent
 * Hires list + Leave Requests list), then a Review Cycles strip with
 * progress-bar rows.
 *
 * Wrapper matches `page.tsx` exactly (`p-6 max-w-6xl`) so the swap
 * from loading to loaded is layout-stable — no CLS. A single
 * `role="status"` + `aria-label` on the outer wrapper is the load
 * announcement for assistive tech; each `Skeleton` is decorative
 * (`aria-hidden`) so no live-region spam.
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="p-6 max-w-6xl"
    >
      {/* Belt-and-braces: aria-label alone isn't reliably announced
          by every screen reader on a role="status" region (notably
          some VoiceOver versions). The sr-only text below is the
          announce-able payload; aria-label remains as the accessible
          name. Decorative Skeleton children stay aria-hidden. */}
      <span className="sr-only">Loading dashboard…</span>

      {/* Header — mirrors dashboard/page.tsx: h1 at var(--step-3) sits
          inside an mb-8 wrapper, with a `mt-1 text-sm` p (~20px) below.
          Skeletons match those heights exactly to keep CLS at zero. */}
      <div className="mb-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-1 h-5 w-96 max-w-full" />
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Two-column panel pair: Recent Hires + Leave Requests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Hires — mirrors page.tsx <ul> rows: Avatar size="sm"
            (h-8 w-8), name + role text, single Badge on the right. */}
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-20" />
          </div>
          <div className="divide-y divide-(--border-default)">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        </div>

        {/* Leave Requests — mirrors LeaveItem markup: each row is
            `py-3 px-4 rounded-xl` (the LeaveItem applies this internally,
            not via panel padding), Avatar size="sm" (h-8 w-8), name +
            date-line with icon, and TWO badges (type + status) clustered
            in a `gap-1.5 shrink-0` flex on the right. */}
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-20" />
          </div>
          <div className="divide-y divide-(--border-default)">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl px-4 py-3"
              >
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review Cycles strip */}
      <div className="mt-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-7 w-20" />
        </div>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-10" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
              <Skeleton className="h-5 w-20 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
