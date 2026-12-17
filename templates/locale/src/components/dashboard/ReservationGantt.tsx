/* ReservationGantt — timeline view used on /dashboard/reservations.
 *
 * Properties form rows; reservations render as channel-coloured bars positioned
 * across a configurable day window. Each bar is a real <button> focusable in
 * tab order so screen readers can announce guest/dates/channel/total via
 * `aria-label`, and keyboard users can extend stays via ArrowRight (per WCAG
 * 2.2 SC 2.5.7 Dragging Movements — the mouse drag-to-extend has a keyboard
 * alternative). Mouse drag-to-extend is intentionally not implemented in this
 * static export; developer wires their own pointer/event handling once a real
 * reservation API is connected.
 */
"use client";

import { useMemo, useState } from "react";
import type { Reservation, Property, Guest, ChannelId } from "@/lib/locale-mock-data";
import { findGuest } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface ReservationGanttProps {
  /** Properties form the rows — order is preserved. */
  properties: Property[];
  /** All reservations; rendered when they overlap the day window. */
  reservations: Reservation[];
  /** Window start (YYYY-MM-DD). Defaults to DEMO_TODAY. */
  windowStart: string;
  /** Number of days in the window (column count). Default 14. */
  windowDays?: number;
  className?: string;
}

const CHANNEL_SEV: Record<ChannelId, "success" | "info" | "warning" | "error"> = {
  airbnb: "success",
  booking: "info",
  vrbo: "warning",
  expedia: "info",
  direct: "success",
};

const CHANNEL_LABEL: Record<ChannelId, string> = {
  airbnb: "Airbnb",
  booking: "Booking.com",
  vrbo: "VRBO",
  expedia: "Expedia",
  direct: "Direct",
};

const MS_PER_DAY = 86_400_000;

function dayDelta(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((b - a) / MS_PER_DAY);
}

function addDays(iso: string, days: number): string {
  const t = new Date(`${iso}T00:00:00Z`).getTime() + days * MS_PER_DAY;
  return new Date(t).toISOString().slice(0, 10);
}

function formatDay(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
    ...opts,
  });
}

interface BarPosition {
  reservation: Reservation;
  startCol: number;  // 1-indexed grid column the bar starts on (1 = day 0)
  spanCols: number;  // number of day columns the bar covers in-window
  truncatedStart: boolean;
  truncatedEnd: boolean;
}

function projectToWindow(
  reservation: Reservation,
  windowStart: string,
  windowDays: number,
  override?: { checkOut?: string },
): BarPosition | null {
  const checkOut = override?.checkOut ?? reservation.checkOut;
  const startDelta = dayDelta(windowStart, reservation.checkIn);
  const endDelta = dayDelta(windowStart, checkOut);
  // Skip reservations entirely outside the window.
  if (endDelta <= 0 || startDelta >= windowDays) return null;
  const startCol = Math.max(0, startDelta);
  const endCol = Math.min(windowDays, endDelta);
  return {
    reservation: { ...reservation, checkOut },
    startCol: startCol + 1, // grid columns 1-indexed
    spanCols: Math.max(1, endCol - startCol),
    truncatedStart: startDelta < 0,
    truncatedEnd: endDelta > windowDays,
  };
}

export function ReservationGantt({
  properties,
  reservations,
  windowStart,
  windowDays = 14,
  className,
}: ReservationGanttProps) {
  // Keyboard "extend stay" mock — track per-reservation override checkOut dates.
  // In production, the developer wires this to a mutation against their booking API.
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  const dayLabels = useMemo(
    () => Array.from({ length: windowDays }, (_, i) => addDays(windowStart, i)),
    [windowStart, windowDays],
  );

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    reservationId: string,
    currentCheckOut: string,
    currentCheckIn: string,
  ) => {
    let delta = 0;
    if (e.key === "ArrowRight") delta = e.shiftKey ? 7 : 1;
    else if (e.key === "ArrowLeft") delta = e.shiftKey ? -7 : -1;
    else if (e.key === "Home") {
      // Reset to the original checkOut by clearing the override for this id.
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[reservationId];
        return next;
      });
      e.preventDefault();
      return;
    } else {
      return;
    }
    e.preventDefault();
    const proposed = addDays(currentCheckOut, delta);
    // Don't allow checkOut to fall on or before checkIn.
    if (dayDelta(currentCheckIn, proposed) < 1) return;
    setOverrides((prev) => ({ ...prev, [reservationId]: proposed }));
  };

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-2xl border border-white/8 bg-[var(--bg-surface)]",
        className,
      )}
      role="region"
      aria-label="Reservation timeline"
    >
      <div
        className="grid min-w-[720px]"
        style={{ gridTemplateColumns: `200px repeat(${windowDays}, minmax(36px, 1fr))` }}
      >
        {/* ── Header row ─────────────────────────────────────────────── */}
        <div className="sticky left-0 z-10 border-b border-r border-white/8 bg-[var(--bg-elevated)] px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          Property
        </div>
        {dayLabels.map((iso, i) => {
          const date = new Date(`${iso}T00:00:00Z`);
          const dow = date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
          const day = date.getUTCDate();
          const isWeekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
          return (
            <div
              key={iso}
              className={cn(
                "border-b border-white/8 px-1 py-3 text-center text-[10px]",
                isWeekend ? "bg-[var(--bg-elevated)]" : "",
              )}
            >
              <p className="font-semibold text-[var(--text-tertiary)]">{dow}</p>
              <p className="font-semibold text-[var(--text-primary)] tabular-nums">{day}</p>
              {i === 0 && (
                <span className="sr-only">
                  Window starts {formatDay(iso, { year: "numeric" })}
                </span>
              )}
            </div>
          );
        })}

        {/* ── Property rows + bars ───────────────────────────────────── */}
        {properties.map((property) => {
          const propertyReservations = reservations
            .filter((r) => r.propertyId === property.id && r.status !== "Cancelled")
            .map((r) =>
              projectToWindow(r, windowStart, windowDays, {
                checkOut: overrides[r.id] ?? r.checkOut,
              }),
            )
            .filter((b): b is BarPosition => b !== null);

          return (
            <div key={property.id} className="contents">
              {/* Property label (sticky left col) */}
              <div className="sticky left-0 z-10 flex items-center border-b border-r border-white/6 bg-[var(--bg-surface)] px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {property.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-tertiary)]">{property.city}</p>
                </div>
              </div>

              {/* Day cells (background grid) */}
              {dayLabels.map((iso) => {
                const date = new Date(`${iso}T00:00:00Z`);
                const isWeekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
                return (
                  <div
                    key={`${property.id}-${iso}`}
                    className={cn(
                      "relative border-b border-white/6 min-h-[56px]",
                      isWeekend ? "bg-[var(--bg-elevated)]/50" : "",
                    )}
                  />
                );
              })}

              {/* Reservation bars positioned via grid column / span. They
                  occupy the same row as the day cells above by sharing the
                  CSS grid and overlaying via gridColumn directives. */}
              {propertyReservations.map((bar) => {
                const r = bar.reservation;
                const guest: Guest | undefined = findGuest(r.guestId);
                const guestName = guest ? `${guest.firstName} ${guest.lastName}` : "Guest";
                const sev = CHANNEL_SEV[r.channel];
                const details = `${guestName}, ${CHANNEL_LABEL[r.channel]} booking from ${formatDay(r.checkIn)} to ${formatDay(r.checkOut)}, ${r.guests} guests, total ${r.currency} ${r.totalAmount}. Press arrow keys to extend or shorten the stay.`;

                return (
                  <div
                    key={r.id}
                    className="contents"
                    aria-hidden="false"
                  >
                    <button
                      type="button"
                      onKeyDown={(e) => handleKeyDown(e, r.id, r.checkOut, r.checkIn)}
                      className="group relative z-20 m-1.5 flex h-9 items-center justify-between gap-1 self-center overflow-hidden rounded-md px-2 text-left text-[11px] font-medium text-brand-accent-foreground [html.light_&]:text-white outline-none ring-offset-2 ring-offset-[var(--bg-surface)] transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                      style={{
                        gridColumnStart: bar.startCol + 1, // +1 for property column
                        gridColumnEnd: `span ${bar.spanCols}`,
                        gridRowStart: properties.indexOf(property) + 2, // +2 for header + 1-indexed
                        background: `color-mix(in srgb, var(--severity-${sev}) 92%, var(--bg-surface))`,
                        borderLeftWidth: bar.truncatedStart ? 0 : 2,
                        borderRightWidth: bar.truncatedEnd ? 0 : 2,
                        borderColor: `color-mix(in srgb, var(--severity-${sev}) 90%, transparent)`,
                      }}
                    >
                      <span className="truncate font-semibold">{guest?.firstName ?? "Guest"}</span>
                      <span aria-hidden="true" className="shrink-0 text-[10px]">
                        {CHANNEL_LABEL[r.channel].slice(0, 3)}
                      </span>
                      <span className="sr-only">{details}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Channel legend */}
      <div className="flex flex-wrap items-center gap-3 border-t border-white/8 bg-[var(--bg-elevated)] px-4 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          Channels
        </span>
        {(Object.keys(CHANNEL_LABEL) as ChannelId[]).map((id) => (
          <span key={id} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: `color-mix(in srgb, var(--severity-${CHANNEL_SEV[id]}) 75%, transparent)`,
              }}
              aria-hidden="true"
            />
            <span className="text-[11px] text-[var(--text-secondary)]">{CHANNEL_LABEL[id]}</span>
          </span>
        ))}
        <span className="ml-auto text-[10px] text-[var(--text-tertiary)]">
          Tab to a booking · ←/→ to extend · Shift +←/→ for 7 days · Home to reset
        </span>
      </div>
    </div>
  );
}
