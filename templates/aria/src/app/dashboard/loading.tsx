import { Skeleton } from "@/components/ui/skeleton";

/**
 * Aria dashboard loading state: composes the Skeleton primitive
 * into a believable shape that mirrors the chat surface rendered by
 * `dashboard/page.tsx` → `DashboardChatShell`: a left-hand conversation
 * history panel (lg+) and a main chat column with header, AI-disclosure
 * strip, message log, suggestion row, and composer input.
 *
 * The outer wrapper mirrors `DashboardChatShell`'s
 * (`flex h-full -m-6 -mb-6`) so the swap from loading → loaded is
 * layout-stable. The `<main>` ancestor in `dashboard/layout.tsx`
 * supplies `p-6`; the negative margin cancels it, identical to the
 * real chat shell.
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
      className="flex h-full -m-6 -mb-6"
    >
      <span className="sr-only">Loading dashboard…</span>
      {/* Main chat column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Chat header (breadcrumb + model selector + actions) */}
        <header className="flex items-center justify-between border-b border-(--glass-8) px-4 py-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg lg:hidden" />
            <Skeleton className="h-5 w-48" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-32 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </header>

        {/* AI disclosure strip */}
        <div className="border-b border-(--glass-8) px-4 py-2">
          <Skeleton className="h-3 w-80 max-w-full" />
        </div>

        {/* Message log */}
        <div className="flex-1 overflow-hidden py-6">
          <div className="mx-auto max-w-3xl space-y-6 px-4">
            {/* User message (right-aligned bubble) */}
            <div className="flex justify-end">
              <div className="max-w-[80%] space-y-2 rounded-2xl border border-(--glass-10) bg-(--bg-surface) p-4">
                <Skeleton className="h-3 w-64" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>

            {/* Assistant message (left-aligned, with avatar) */}
            <div className="flex gap-3">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-11/12" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>

            {/* Another user message */}
            <div className="flex justify-end">
              <div className="max-w-[80%] space-y-2 rounded-2xl border border-(--glass-10) bg-(--bg-surface) p-4">
                <Skeleton className="h-3 w-40" />
              </div>
            </div>

            {/* Another assistant message */}
            <div className="flex gap-3">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          </div>
        </div>

        {/* Suggestion chips */}
        <div className="mx-auto mb-4 flex max-w-3xl flex-wrap gap-2 px-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-32 rounded-xl" />
          ))}
        </div>

        {/* Composer input */}
        <div className="border-t border-(--glass-8) p-4">
          <div className="mx-auto max-w-3xl">
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
