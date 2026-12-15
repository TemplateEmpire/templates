import { Skeleton } from "@/components/ui/skeleton";

/**
 * ShieldOps Aegis cybersecurity dashboard loading state — composes the
 * Skeleton primitive into a believable shape that mirrors
 * `dashboard/page.tsx`: live security overview header, 4-card stat
 * row, alerts-stream + MITRE/origins sidebar, severity donut + risk
 * heatmap pair, and the 24-hour detection activity histogram.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper
 * (`p-6 space-y-6`) so the swap from loading to loaded is
 * layout-stable — no CLS. `dashboard/layout.tsx` does not apply its
 * own padding, so this wrapper carries the kit's full dashboard
 * gutter.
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
      className="p-6 space-y-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Page header — title + live ticker on left, status pill on right */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-4 w-40" />
      </div>

      {/* Stats row — 4 cards with icon+sparkline, big number, label+delta */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5 space-y-3"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="h-7 w-28" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-14" />
            </div>
          </div>
        ))}
      </div>

      {/* Live Alerts (col-span-2) + MITRE/Origins sidebar */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-(--border-subtle)">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-5 py-3 border-b border-(--border-subtle) last:border-b-0"
              >
                <Skeleton className="h-4 w-10 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-3 w-12 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {/* MITRE coverage */}
          <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-10" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>

          {/* Top threat origins */}
          <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
            <Skeleton className="h-4 w-36 mb-3" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-3 w-4" />
                  <Skeleton className="h-3 flex-1" />
                  <Skeleton className="h-1.5 w-20 rounded-full" />
                  <Skeleton className="h-3 w-7" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Severity donut + Risk heatmap */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
          <Skeleton className="h-4 w-40 mb-4" />
          <div className="flex items-center gap-8">
            <Skeleton className="h-32 w-32 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full shrink-0" />
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-1.5 flex-1 rounded-full" />
                  <Skeleton className="h-3 w-8" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
          <Skeleton className="h-4 w-56 mb-4" />
          <div className="flex gap-2">
            <div className="flex flex-col justify-between py-1 pr-1 gap-2">
              <Skeleton className="h-2.5 w-6" />
              <Skeleton className="h-2.5 w-6" />
              <Skeleton className="h-2.5 w-6" />
            </div>
            <div className="flex-1">
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Skeleton key={i} className="min-h-[60px] w-full" />
                ))}
              </div>
              <div className="flex justify-between mt-2 px-1">
                <Skeleton className="h-2.5 w-14" />
                <Skeleton className="h-2.5 w-12" />
                <Skeleton className="h-2.5 w-14" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detection activity histogram */}
      <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
        <div className="flex items-center justify-between mb-3">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-4 w-4" />
        </div>
        <div className="flex items-end gap-[3px] h-20">
          {Array.from({ length: 48 }).map((_, i) => (
            <Skeleton
              key={i}
              className="flex-1 rounded-sm"
              style={{ height: `${30 + ((i * 37) % 65)}%` }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-2.5 w-8" />
        </div>
      </div>
    </div>
  );
}
