"use client";

import * as React from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CircleCheck,
  CircleDot,
  TriangleAlert,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { cn } from "@/lib/utils";

export type ActivityTone = "success" | "warning" | "error" | "info" | "neutral";

/**
 * Curated icon set the rail can render. Events reference these by
 * string identifier (`iconName`) so the event pool stays fully
 * serializable — required for the common pattern where a Server
 * Component reads the pool and hands it to this Client Component.
 *
 * Developers can extend the map by importing additional Lucide icons here.
 * Adding a key automatically widens `ActivityIconName` via the
 * `keyof typeof ICON_MAP` type below. */
export const ICON_MAP = {
  activity: Activity,
  "arrow-up-right": ArrowUpRight,
  bell: Bell,
  "check-circle": CircleCheck,
  "circle-dot": CircleDot,
  "triangle-alert": TriangleAlert,
  "user-plus": UserPlus,
  zap: Zap,
} as const satisfies Record<string, LucideIcon>;

export type ActivityIconName = keyof typeof ICON_MAP;

export interface ActivityEvent {
  /** Stable identifier for the pool entry — used as a logical event
      key. The rail derives unique per-frame React keys internally by
      suffixing with a monotonic counter, so the same pool id can appear
      multiple times in the visible window without React key collisions. */
  id: string;
  /** Optional Lucide icon by name. References `ICON_MAP` so the event
      stays serializable across the Server→Client component boundary. */
  iconName?: ActivityIconName;
  /** Primary text — the "what happened". */
  title: string;
  /** Secondary text — the "who / where" or short metadata. */
  meta?: string;
  /** Optional trailing badge — e.g. "+$1,420", "blocked", "AAA". */
  badge?: string;
  /** Visual tone for the badge. Maps to `--severity-*` tokens. */
  badgeTone?: ActivityTone;
}

interface LiveActivityRailProps {
  /** Pool of events the rail rotates through. The rail cycles the pool
      via a monotonic cursor (modulo `events.length`) — it does NOT
      randomly sample. Works with any non-empty pool; the canonical
      kits ship 12+ entries so the visible window rolls before
      repeating.

      Should be a stable reference (e.g. a module-level `const`). The
      rail re-syncs its internal feed when the reference changes, so
      passing a freshly-created array literal each render will reset
      the feed on every parent render. */
  events: ReadonlyArray<ActivityEvent>;
  /** [min, max] ms between ticks. Default `[4000, 8000]` — produces a
      "live but not anxious" cadence per audit recommendation. */
  intervalMs?: readonly [number, number];
  /** Max events visible in the rail at once. Default `5`. */
  maxVisible?: number;
  /** Heading text for the rail (rendered as section header). */
  heading?: string;
  /** Subtle "LIVE" pulse next to the heading. Default `true`. */
  showLiveIndicator?: boolean;
  className?: string;
}

// Module-level constants so the default-param identity is stable across
// renders — the effect dependency check would otherwise see a new array
// every render and tear down/restart the timer (Codex P2 + Copilot).
const DEFAULT_INTERVAL_MS: readonly [number, number] = [4000, 8000];
const DEFAULT_MAX_VISIBLE = 5;

const TONE_TO_CLASS: Record<ActivityTone, string> = {
  success: "bg-[color-mix(in_oklch,var(--severity-success)_18%,transparent)] text-[var(--severity-success)]",
  warning: "bg-[color-mix(in_oklch,var(--severity-warning)_18%,transparent)] text-[var(--severity-warning)]",
  error: "bg-[color-mix(in_oklch,var(--severity-error)_18%,transparent)] text-[var(--severity-error)]",
  info: "bg-[color-mix(in_oklch,var(--severity-info)_18%,transparent)] text-[var(--severity-info)]",
  neutral: "bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
};

/**
 * Live activity rail — a feed of simulated events that ticks
 * every 4-8s to give dashboards a "live" feel without real backend
 * coupling.
 *
 * SSR-safe: initial render shows the first `maxVisible` entries from
 * the pool in deterministic order. The interval timer (and its cursor
 * rotation through the pool) kicks in inside `useEffect`, so hydration
 * never sees mismatched markup.
 *
 * Reduced motion: when `prefers-reduced-motion: reduce` is set, the
 * timer is suppressed and the rail renders the initial static set with
 * no enter/exit animations. Mirrors the kit's global reduced-motion
 * strategy (designed alternative, not blanket suppression).
 *
 * Each kit feeds its own domain-appropriate event pool — signups for
 * SaaS, transactions for fintech, threats for cybersecurity, fleet
 * events for logistics, etc. The local `src/lib/live-activity-data.ts`
 * is the kit's event pool.
 */
export function LiveActivityRail({
  events,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxVisible = DEFAULT_MAX_VISIBLE,
  heading = "Live activity",
  showLiveIndicator = true,
  className,
}: LiveActivityRailProps) {
  // Deterministic initial slice — hydration-safe.
  const initial = React.useMemo(
    () => events.slice(0, maxVisible),
    [events, maxVisible],
  );

  const [feed, setFeed] = React.useState<ActivityEvent[]>(() => initial);
  const cursorRef = React.useRef(maxVisible);
  const dedupeCounterRef = React.useRef(0);

  // Re-sync internal state if the pool or window size changes after
  // mount. Without this, stale frames from the previous pool would
  // linger and the cursor could skip into out-of-range territory.
  // Done via the React-recommended "adjust state during render" pattern
  // (refs + setState in render body) rather than an effect — avoids the
  // double-render of useEffect and satisfies `react-hooks/set-state-in-
  // effect`. See react.dev/learn/you-might-not-need-an-effect.
  const prevEventsRef = React.useRef(events);
  const prevMaxVisibleRef = React.useRef(maxVisible);
  if (
    prevEventsRef.current !== events ||
    prevMaxVisibleRef.current !== maxVisible
  ) {
    prevEventsRef.current = events;
    prevMaxVisibleRef.current = maxVisible;
    setFeed(events.slice(0, maxVisible));
    cursorRef.current = maxVisible;
  }

  React.useEffect(() => {
    if (events.length < 1) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const [minMs, maxMs] = intervalMs;
    let timer: number | undefined;

    const tick = () => {
      // Rotate by cursor so the visible window cycles through the
      // entire pool rather than hitting Math.random duplicates. The
      // `events.length < 1` guard above means the pool is non-empty;
      // the `!next` guard satisfies `noUncheckedIndexedAccess`.
      const next = events[cursorRef.current % events.length];
      cursorRef.current += 1;
      if (!next) return;
      // Suffix the id so React's key stays unique even when the pool
      // wraps around — same logical event, new live frame.
      const frameId = `${next.id}__${dedupeCounterRef.current++}`;
      setFeed((prev) => [{ ...next, id: frameId }, ...prev].slice(0, maxVisible));

      const delay = minMs + Math.random() * (maxMs - minMs);
      timer = window.setTimeout(tick, delay);
    };

    const firstDelay = minMs + Math.random() * (maxMs - minMs);
    timer = window.setTimeout(tick, firstDelay);

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [events, intervalMs, maxVisible]);

  return (
    <section
      aria-label={heading}
      className={cn(
        "rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5",
        className,
      )}
    >
      <header className="mb-4 flex items-center gap-2">
        <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          {heading}
        </h3>
        {showLiveIndicator ? (
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="relative inline-flex h-1.5 w-1.5"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--severity-success)] opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--severity-success)]" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Live
            </span>
          </span>
        ) : null}
      </header>

      {/* The live-region lives on a wrapping <div>, not the <ol>: `role="log"`
          is not an allowed role for a list element (aria-allowed-role) and
          putting it on the <ol> also stripped the implicit list/listitem
          semantics from its <li> children (orphaned listitems). The <ol>/<li>
          structure is preserved intact inside the log region. */}
      <div role="log" aria-live="polite" aria-relevant="additions">
        <ol className="flex flex-col gap-2.5">
          <AnimatePresence initial={false}>
            {feed.map((event) => {
            const Icon = event.iconName ? ICON_MAP[event.iconName] : null;
            return (
              <motion.li
                key={event.id}
                layout="position"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3"
              >
                {Icon ? (
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-tertiary)]"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-[var(--text-primary)]">
                    {event.title}
                  </span>
                  {event.meta ? (
                    <span className="truncate text-xs text-[var(--text-tertiary)]">
                      {event.meta}
                    </span>
                  ) : null}
                </div>
                {event.badge ? (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      TONE_TO_CLASS[event.badgeTone ?? "neutral"],
                    )}
                  >
                    {event.badge}
                  </span>
                ) : null}
              </motion.li>
            );
          })}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  );
}
LiveActivityRail.displayName = "LiveActivityRail";
