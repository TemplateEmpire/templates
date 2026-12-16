import { Skeleton } from "@/components/ui/skeleton";

/**
 * Located at `src/app/app/(dashboard)/loading.tsx` so it scopes to the dashboard
 * index (`/app`) only — placing it at `src/app/app/loading.tsx` would make it
 * the segment-level fallback for `/app` AND all nested routes (alerts, vehicles,
 * drivers, …). The `(dashboard)` route group brackets don't affect the URL —
 * `/app` still serves — but they do scope this loading boundary to siblings
 * inside the group.
 *
 * Composes the Skeleton primitive into a believable shape that mirrors
 * `(dashboard)/page.tsx`: PageHeader, 4-card FleetKpis row, live fleet map +
 * alert panel pair, then the vehicle fleet table.
 *
 * The outer wrapper mirrors `page.tsx`'s exact wrapper (`space-y-6
 * lg:space-y-8`) so the swap from loading to loaded is layout-stable — no CLS.
 * The `<main>` ancestor in `app/layout.tsx` (via AppShell) already supplies its
 * own padding, so no additional padding is set here.
 *
 * A single `role="status"` + `aria-label` on the outer wrapper is the load
 * announcement for assistive tech. Each `Skeleton` is decorative (`aria-hidden`)
 * so no live-region spam.
 */
export default function AppDashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading fleet dashboard"
      className="space-y-6 lg:space-y-8"
    >
      {/* Belt-and-braces: aria-label alone isn't reliably announced by
          every screen reader on a role="status" region (notably some
          VoiceOver versions). The sr-only text below is the
          announce-able payload; aria-label remains as the accessible
          name. Decorative Skeleton children stay aria-hidden. */}
      <span className="sr-only">Loading fleet dashboard…</span>

      {/* PageHeader */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-8 w-28 shrink-0" />
      </div>

      {/* FleetKpis — 4-card row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-6 w-6 rounded-md" />
            </div>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-6 w-full" />
          </div>
        ))}
      </div>

      {/* Fleet Map + Alert Panel pair */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
          {/* Loaded map is an SVG with viewBox 480×280 (12:7) and
              `h-auto w-full`, so its rendered height scales with
              container width. Use aspect-[12/7] here so the loading
              block scales identically — fixed `h-[280px]` would
              mismatch on most breakpoints and introduce CLS. */}
          <Skeleton className="aspect-[12/7] w-full rounded-xl" />
          <div className="mt-3 flex flex-wrap items-center gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <Skeleton className="h-2.5 w-2.5 rounded-full" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <Skeleton className="mb-4 h-4 w-28" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="space-y-2 rounded-lg border border-[var(--border-subtle)] p-3"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-12" />
                </div>
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Vehicle Fleet table — mirrors page.tsx's `<table class="dense-table">`
          inside an `overflow-x-auto` wrapper. dense-table rows are fixed
          at 34px so we let the row heights come from the CSS rule, not
          from per-cell skeleton heights. Skeleton blocks sit inside real
          `<th>` / `<td>` cells so the column widths track the loaded
          table exactly — eliminating CLS on swap. */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-32" />
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr>
                {["Vehicle", "Status", "Driver", "Route", "Fuel", "Last update"].map(
                  (h) => (
                    <th key={h}>
                      <Skeleton className="h-2.5 w-16" />
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3.5 w-3.5 rounded" />
                      <div className="space-y-1">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-2.5 w-16" />
                      </div>
                    </div>
                  </td>
                  <td>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </td>
                  <td>
                    <Skeleton className="h-3 w-24" />
                  </td>
                  <td>
                    <Skeleton className="h-3 w-16" />
                  </td>
                  <td>
                    <div className="flex min-w-[96px] items-center gap-2">
                      <Skeleton className="h-2 w-16 rounded-full" />
                      <Skeleton className="h-3 w-8" />
                    </div>
                  </td>
                  <td>
                    <Skeleton className="h-3 w-20" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
