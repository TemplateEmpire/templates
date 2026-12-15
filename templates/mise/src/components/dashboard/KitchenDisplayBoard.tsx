"use client";

import { useEffect, useState } from "react";
import { Flame, Salad, IceCreamCone, Wine } from "lucide-react";
import { ORDERS, type Order, type OrderStatus, type Station } from "@/lib/dashboard-data";
import { useMotionPreference } from "@/hooks/use-motion-preference";

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  ready: "Ready",
  served: "Served",
};

const STATUS_ORDER: OrderStatus[] = ["new", "in_progress", "ready", "served"];

const STATION_ICON: Record<Station, typeof Flame> = {
  Grill: Flame,
  Larder: Salad,
  Pastry: IceCreamCone,
  Drinks: Wine,
};

/** Returns the colour cue for a given elapsed time (in minutes).
 *  0–6 m → success (green), 6–12 m → warning (amber), 12+ m → error (red). */
function ageSeverity(minutes: number): "success" | "warning" | "error" {
  if (minutes < 6) return "success";
  if (minutes < 12) return "warning";
  return "error";
}

function formatElapsed(minutes: number): string {
  const m = Math.max(0, Math.floor(minutes));
  return `${String(m).padStart(2, "0")}:${String(0).padStart(2, "0")}`;
}

/**
 * KitchenDisplayBoard — 4-column kanban (New · In Progress · Ready · Served).
 *
 * Tickets carry a station-routing badge per item, an elapsed timer that
 * shifts colour at 6 / 12 minutes, and a primary action that promotes the
 * ticket to the next column. Timer ticks every 30 seconds, gated by the
 * shared motion preference hook so reduced-motion users get a static board.
 */
export function KitchenDisplayBoard() {
  const { motionEnabled } = useMotionPreference();
  /* Per-ticket additional minutes added on top of the seed value, advanced
   * by the timer effect. SSR renders 0 (so the seed alone shows). Client
   * hydrates and starts ticking. */
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!motionEnabled) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, [motionEnabled]);

  const ordersByStatus = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    cards: ORDERS.filter((o) => o.status === status),
  }));

  return (
    <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">Kitchen display</h2>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">
            {ORDERS.length} active tickets · auto-routes by station
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(["success", "warning", "error"] as const).map((sev, i) => (
            <div key={sev} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: `var(--severity-${sev})` }}
                aria-hidden="true"
              />
              <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">
                {i === 0 ? "0–6m" : i === 1 ? "6–12m" : "12m+"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ordersByStatus.map((col) => (
          <div key={col.status} className="rounded-xl border border-white/8 bg-(--bg-deep) p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
                {col.label}
              </span>
              <span className="text-[10px] font-semibold text-(--text-tertiary)">{col.cards.length}</span>
            </div>
            <div className="flex flex-col gap-2">
              {col.cards.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/8 p-4 text-center text-[11px] text-(--text-tertiary)">
                  No tickets
                </p>
              ) : (
                col.cards.map((order) => (
                  <KitchenTicketCard key={order.id} order={order} extraMinutes={tick} />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KitchenTicketCard({ order, extraMinutes }: { order: Order; extraMinutes: number }) {
  const liveMinutes =
    order.status === "served" ? order.elapsedMinutes : order.elapsedMinutes + Math.floor(extraMinutes / 2);
  const sev = ageSeverity(liveMinutes);
  return (
    <article
      className="rounded-lg border border-white/8 bg-(--bg-surface) p-3"
      aria-label={`Order ${order.id} for ${order.table}, ${order.itemCount} items, ${formatElapsed(liveMinutes)} elapsed`}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <p className="text-[11px] font-mono font-semibold text-(--text-primary)">{order.id}</p>
        <span className="text-[10px] text-(--text-tertiary)">{order.table}</span>
      </div>
      <p className="mb-2 text-[10px] text-(--text-tertiary)">
        {order.itemCount} items · {order.ticketValue}
      </p>

      {/* Station routing chips */}
      <div className="mb-2 flex flex-wrap gap-1">
        {order.stations.map((s) => {
          const Icon = STATION_ICON[s];
          return (
            <span
              key={s}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-(--bg-elevated) px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-(--text-secondary)"
              aria-label={`Routed to ${s} station`}
            >
              <Icon className="h-2.5 w-2.5" aria-hidden="true" />
              {s}
            </span>
          );
        })}
      </div>

      {/* Age cue */}
      <span
        className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
        style={{
          color: `var(--severity-${sev})`,
          background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
          borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
        }}
      >
        {order.status === "served" ? "Done" : formatElapsed(liveMinutes)}
      </span>
    </article>
  );
}
