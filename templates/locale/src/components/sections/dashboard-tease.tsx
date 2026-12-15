/* DEMO_CONTENT
 * Dashboard tease — homepage merchandising of the kit's strongest asset.
 *
 * The dashboard ships eight wired subroutes (analytics, channels, guests,
 * housekeeping, messages, properties, reservations, settings) but it's
 * entirely behind /login + /register on the marketing surface — a developer
 * scanning the homepage against shadcn / Vercel templates would never see
 * it. This section gives a static 3-pane snapshot inside a single
 * "browser chrome" preview window so it reads visually distinct from the
 * mini-tile previews inside the Collection feature cards above
 * (those are tiny stamps; this is a wide product screenshot).
 *
 * Server Component — pure JSX + SVG. Drives off DEMO_TODAY-anchored mock
 * data, hard-coded colour-token strings, and OccupancyRingGauge (which is
 * itself pure SVG). The interactive ReservationGantt / RoomStatusTile
 * modules are intentionally NOT imported — they're "use client" with
 * state, and this surface is non-interactive.
 *
 * `IS_DEMO` is read at module scope so the inactive CTA branch is
 * dead-code-eliminated from production builds, matching layout.tsx + login.tsx.
 */
import Link from "next/link";
import { ArrowRight, Calendar, ClipboardList, LineChart, Sparkles, Brush, AlertCircle, MoonStar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { OccupancyRingGauge } from "@/components/dashboard/OccupancyRingGauge";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import {
  PROPERTIES,
  RESERVATIONS,
  ROOMS,
  DEMO_TODAY,
  findGuest,
  type ChannelId,
  type Room,
  type RoomStatus,
} from "@/lib/locale-mock-data";

/* Inlined at build time → dead-code-eliminated from production builds. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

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

/* ── Pane 1: Reservation Gantt (mini, 7-day window, 5 properties) ─── */

const GANTT_WINDOW_DAYS = 7;
const GANTT_PROPERTY_LIMIT = 5;

interface MiniBar {
  reservationId: string;
  guestFirst: string;
  channel: ChannelId;
  startCol: number; // 1-indexed within the day grid
  spanCols: number;
  truncatedStart: boolean;
  truncatedEnd: boolean;
}

function projectMini(
  reservation: { id: string; checkIn: string; checkOut: string; guestId: string; channel: ChannelId },
  windowStart: string,
  windowDays: number,
): MiniBar | null {
  const startDelta = dayDelta(windowStart, reservation.checkIn);
  const endDelta = dayDelta(windowStart, reservation.checkOut);
  if (endDelta <= 0 || startDelta >= windowDays) return null;
  const startCol = Math.max(0, startDelta);
  const endCol = Math.min(windowDays, endDelta);
  const guest = findGuest(reservation.guestId);
  return {
    reservationId: reservation.id,
    guestFirst: guest?.firstName ?? "Guest",
    channel: reservation.channel,
    startCol: startCol + 1,
    spanCols: Math.max(1, endCol - startCol),
    truncatedStart: startDelta < 0,
    truncatedEnd: endDelta > windowDays,
  };
}

function GanttPane() {
  // Start the window 2 days before DEMO_TODAY so a few bars are mid-stay.
  const windowStart = addDays(DEMO_TODAY, -2);
  const dayLabels = Array.from({ length: GANTT_WINDOW_DAYS }, (_, i) => addDays(windowStart, i));
  const properties = PROPERTIES.filter((p) => p.status === "Active").slice(0, GANTT_PROPERTY_LIMIT);
  const todayCol = dayDelta(windowStart, DEMO_TODAY) + 1;

  return (
    <div
      className="flex h-full flex-col"
      role="img"
      aria-label="Reservation timeline preview showing five properties across a seven-day window with channel-coloured booking bars."
    >
      {/* Pane header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
            Reservations
          </span>
        </div>
        <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
          7-day window
        </span>
      </div>

      <div className="flex-1 overflow-hidden rounded-md border border-white/8 bg-[var(--bg-elevated)]/60">
        <div
          className="grid h-full text-[10px]"
          style={{
            gridTemplateColumns: `92px repeat(${GANTT_WINDOW_DAYS}, minmax(0, 1fr))`,
            gridTemplateRows: `28px repeat(${properties.length}, minmax(0, 1fr))`,
          }}
        >
          {/* Header row */}
          <div className="border-b border-r border-white/8 px-2 py-1 text-[9px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Property
          </div>
          {dayLabels.map((iso) => {
            const date = new Date(`${iso}T00:00:00Z`);
            const day = date.getUTCDate();
            const isToday = iso === DEMO_TODAY;
            return (
              <div
                key={iso}
                className="border-b border-white/8 px-1 py-1 text-center"
              >
                <span
                  className={`tabular-nums ${isToday ? "font-bold text-[var(--brand-accent-text)]" : "text-[var(--text-tertiary)]"}`}
                >
                  {day}
                </span>
              </div>
            );
          })}

          {/* Property rows */}
          {properties.map((property, rowIdx) => {
            const bars = RESERVATIONS.filter(
              (r) => r.propertyId === property.id && r.status !== "Cancelled",
            )
              .map((r) => projectMini(r, windowStart, GANTT_WINDOW_DAYS))
              .filter((b): b is MiniBar => b !== null);

            return (
              <div key={property.id} className="contents">
                {/* Property label */}
                <div className="flex items-center border-b border-r border-white/6 px-2">
                  <p className="truncate text-[10px] font-medium text-[var(--text-primary)]">
                    {property.name}
                  </p>
                </div>
                {/* Day cells (background) */}
                {dayLabels.map((iso) => {
                  const isToday = iso === DEMO_TODAY;
                  return (
                    <div
                      key={`${property.id}-${iso}`}
                      className={`border-b border-white/6 ${isToday ? "bg-[var(--brand-accent)]/6" : ""}`}
                    />
                  );
                })}
                {/* Bars overlay — share row via gridRowStart */}
                {bars.map((bar) => {
                  const sev = CHANNEL_SEV[bar.channel];
                  return (
                    <div
                      key={bar.reservationId}
                      className="relative z-10 m-0.5 flex items-center self-center overflow-hidden rounded px-1.5 py-0.5"
                      style={{
                        gridColumnStart: bar.startCol + 1, // +1 for property col
                        gridColumnEnd: `span ${bar.spanCols}`,
                        gridRowStart: rowIdx + 2, // +2 for header row + 1-index
                        height: 18,
                        background: `color-mix(in srgb, var(--severity-${sev}) 75%, var(--bg-surface))`,
                        borderLeftWidth: bar.truncatedStart ? 0 : 1.5,
                        borderRightWidth: bar.truncatedEnd ? 0 : 1.5,
                        borderColor: `color-mix(in srgb, var(--severity-${sev}) 90%, transparent)`,
                      }}
                    >
                      <span className="truncate text-[9px] font-semibold text-brand-accent-foreground">
                        {bar.guestFirst}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* "Today" indicator line — vertical accent stripe spanning all rows */}
          {todayCol >= 1 && todayCol <= GANTT_WINDOW_DAYS && (
            <div
              className="pointer-events-none relative"
              style={{
                gridColumnStart: todayCol + 1,
                gridColumnEnd: `span 1`,
                gridRowStart: 1,
                gridRowEnd: properties.length + 2,
              }}
              aria-hidden="true"
            >
              <div
                className="absolute inset-y-0 left-0 w-px"
                style={{ background: "color-mix(in srgb, var(--brand-accent) 70%, transparent)" }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Channel legend strip */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {(Object.keys(CHANNEL_LABEL) as ChannelId[]).map((id) => (
          <span key={id} className="flex items-center gap-1">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: `color-mix(in srgb, var(--severity-${CHANNEL_SEV[id]}) 75%, transparent)`,
              }}
              aria-hidden="true"
            />
            <span className="text-[9px] text-[var(--text-tertiary)]">{CHANNEL_LABEL[id]}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Pane 2: Housekeeping status grid (mini, 8 rooms) ─────────────── */

const HOUSEKEEPING_STATUS_CFG = {
  Clean: { label: "Clean", sev: "success", Icon: Sparkles },
  Dirty: { label: "Dirty", sev: "warning", Icon: Brush },
  InProgress: { label: "In progress", sev: "info", Icon: AlertCircle },
  DoNotDisturb: { label: "DND", sev: "info", Icon: MoonStar },
} as const;

function HousekeepingPane() {
  // Pick a curated mix that shows all four statuses (first two of each).
  const mix: Room[] = (["Clean", "Dirty", "InProgress", "DoNotDisturb"] as RoomStatus[])
    .flatMap((status) => ROOMS.filter((r) => r.status === status).slice(0, 2));

  const counts: Record<RoomStatus, number> = { Clean: 0, Dirty: 0, InProgress: 0, DoNotDisturb: 0 };
  for (const r of ROOMS) counts[r.status] += 1;

  return (
    <div
      className="flex h-full flex-col"
      role="img"
      aria-label={`Housekeeping board preview. ${ROOMS.length} units total: ${counts.Clean} clean, ${counts.Dirty} need cleaning, ${counts.InProgress} in progress, ${counts.DoNotDisturb} do not disturb.`}
    >
      {/* Pane header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
            Housekeeping
          </span>
        </div>
        <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
          {ROOMS.length} units
        </span>
      </div>

      {/* Status pill row */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(Object.keys(HOUSEKEEPING_STATUS_CFG) as Array<keyof typeof HOUSEKEEPING_STATUS_CFG>).map((status) => {
          const cfg = HOUSEKEEPING_STATUS_CFG[status];
          const Icon = cfg.Icon;
          return (
            <span
              key={status}
              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
              style={{
                color: `var(--severity-${cfg.sev})`,
                background: `color-mix(in srgb, var(--severity-${cfg.sev}) 12%, transparent)`,
                borderColor: `color-mix(in srgb, var(--severity-${cfg.sev}) 25%, transparent)`,
              }}
            >
              <Icon className="h-2.5 w-2.5" aria-hidden="true" />
              {cfg.label}
              <span className="tabular-nums opacity-80">{counts[status]}</span>
            </span>
          );
        })}
      </div>

      {/* Tile grid */}
      <div className="grid flex-1 grid-cols-2 gap-1.5">
        {mix.slice(0, 8).map((room) => {
          const cfg = HOUSEKEEPING_STATUS_CFG[room.status];
          const Icon = cfg.Icon;
          return (
            <div
              key={room.id}
              className="rounded-md border border-white/8 bg-[var(--bg-elevated)]/60 p-2"
              style={{
                borderLeftWidth: 2,
                borderLeftColor: `color-mix(in srgb, var(--severity-${cfg.sev}) 55%, transparent)`,
              }}
            >
              <div className="flex items-center gap-1">
                <Icon
                  className="h-2.5 w-2.5"
                  style={{ color: `var(--severity-${cfg.sev})` }}
                  aria-hidden="true"
                />
                <span
                  className="text-[8px] font-semibold uppercase tracking-wider"
                  style={{ color: `var(--severity-${cfg.sev})` }}
                >
                  {cfg.label}
                </span>
              </div>
              <p className="mt-1 truncate text-[10px] font-medium text-[var(--text-primary)]">
                {room.unitName}
              </p>
              {room.assignee && (
                <p className="truncate text-[9px] text-[var(--text-tertiary)]">{room.assignee}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Pane 3: Analytics — occupancy ring + KPIs + channel-mix donut ─ */

function AnalyticsPane() {
  // Portfolio occupancy (weighted across active properties).
  const activeProps = PROPERTIES.filter((p) => p.status === "Active");
  const avgOccupancy = Math.round(
    activeProps.reduce((sum, p) => sum + p.occupancyPct, 0) / activeProps.length,
  );

  // Channel mix slices — month-of-may bookings count by channel.
  const mayBookings = RESERVATIONS.filter(
    (r) => r.checkIn.startsWith("2026-05") && r.status !== "Cancelled",
  );
  const channelCounts = mayBookings.reduce<Record<ChannelId, number>>(
    (acc, r) => ({ ...acc, [r.channel]: (acc[r.channel] ?? 0) + 1 }),
    { airbnb: 0, booking: 0, vrbo: 0, expedia: 0, direct: 0 },
  );
  const totalBookings = mayBookings.length || 1;

  // Build cumulative donut arc geometry. Radius = 28, circumference ≈ 175.93.
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;
  const slices = (Object.keys(channelCounts) as ChannelId[])
    .filter((id) => channelCounts[id] > 0)
    .map((id) => {
      const pct = channelCounts[id] / totalBookings;
      const dash = pct * circumference;
      const offset = circumference - cumulative;
      cumulative += dash;
      return { id, pct, dash, offset };
    });

  return (
    <div
      className="flex h-full flex-col"
      role="img"
      aria-label={`Analytics preview. Portfolio occupancy ${avgOccupancy} percent. Channel mix across ${totalBookings} bookings.`}
    >
      {/* Pane header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LineChart className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
            Analytics
          </span>
        </div>
        <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
          Last 30 days
        </span>
      </div>

      {/* Headline KPI strip */}
      <div className="mb-3 grid grid-cols-2 gap-1.5">
        <div className="rounded-md border border-white/8 bg-[var(--bg-elevated)]/60 p-2">
          <p className="text-[8px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            RevPAR
          </p>
          <p className="mt-0.5 font-display text-base font-normal tabular-nums text-[var(--text-primary)]">
            $182
          </p>
          <p
            className="text-[9px] font-semibold"
            style={{ color: "var(--severity-success)" }}
          >
            +9% vs prev
          </p>
        </div>
        <div className="rounded-md border border-white/8 bg-[var(--bg-elevated)]/60 p-2">
          <p className="text-[8px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            ADR
          </p>
          <p className="mt-0.5 font-display text-base font-normal tabular-nums text-[var(--text-primary)]">
            $246
          </p>
          <p
            className="text-[9px] font-semibold"
            style={{ color: "var(--severity-success)" }}
          >
            +4% vs prev
          </p>
        </div>
      </div>

      {/* Occupancy ring + channel donut — side-by-side */}
      <div className="flex flex-1 items-center justify-around gap-3 rounded-md border border-white/8 bg-[var(--bg-elevated)]/60 p-3">
        <div className="flex flex-col items-center gap-1">
          <OccupancyRingGauge value={avgOccupancy} size={64} strokeWidth={6} />
          <p className="text-[9px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Occupancy
          </p>
        </div>

        <div className="flex flex-col items-center gap-1">
          {/* Channel-mix donut — pure SVG, server-rendered. */}
          <div className="relative inline-flex items-center justify-center" style={{ width: 64, height: 64 }}>
            <svg width={64} height={64} viewBox="0 0 64 64" aria-hidden="true" className="-rotate-90">
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--border-primary)"
                strokeWidth="6"
              />
              {slices.map((s) => (
                <circle
                  key={s.id}
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke={`color-mix(in srgb, var(--severity-${CHANNEL_SEV[s.id]}) 80%, transparent)`}
                  strokeWidth="6"
                  strokeDasharray={`${s.dash} ${circumference}`}
                  strokeDashoffset={s.offset}
                />
              ))}
            </svg>
            <span
              className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold tabular-nums text-[var(--text-primary)]"
            >
              {totalBookings}
            </span>
          </div>
          <p className="text-[9px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Channel mix
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Section ─────────────────────────────────────────────────────── */

export function DashboardTease() {
  // Demo build → /dashboard/ live preview. Production builds → /contact/ for a demo
  // request. Both labels match the audit spec exactly.
  const ctaHref = IS_DEMO ? "/dashboard/" : "/contact/";
  const ctaLabel = IS_DEMO ? "Explore the live demo" : "Book a demo";

  return (
    <section
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="dashboard-tease-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.8, 0.55]} intensity={0.1} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            The control deck
          </p>
          <h2
            id="dashboard-tease-heading"
            className="mb-4 font-display font-normal tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)",
              fontFeatureSettings: "'liga' 1, 'dlig' 1",
            }}
          >
            One screen for{" "}
            <span className="italic" style={{ color: "var(--brand-accent)" }}>
              every property, every channel
            </span>
          </h2>
          <p
            className="text-[var(--text-secondary)] leading-relaxed"
            style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}
          >
            Reservations, housekeeping, and revenue analytics, the whole operating picture in one place. Eight wired dashboard subroutes ship with the kit.
          </p>
        </RevealOnScroll>

        {/* Browser-chrome preview window */}
        <RevealOnScroll variant="fade-up" delayMs={120}>
          <div
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-surface)]"
            style={{
              boxShadow:
                "0 20px 60px -20px rgba(0,0,0,0.55), 0 8px 24px -8px rgba(0,0,0,0.35)",
            }}
          >
            {/* Window chrome */}
            <div className="flex items-center justify-between border-b border-white/8 bg-[var(--bg-elevated)] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--severity-error)]/55" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--severity-warning)]/55" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--severity-success)]/55" aria-hidden="true" />
              </div>
              <div className="hidden flex-1 justify-center sm:flex">
                <div className="rounded-md border border-white/8 bg-[var(--bg-surface)] px-3 py-0.5 text-[10px] font-medium text-[var(--text-tertiary)] tabular-nums">
                  app.locale.example / dashboard
                </div>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-tertiary)]">
                Live snapshot
              </span>
            </div>

            {/* 3-pane grid */}
            <div className="grid gap-4 p-4 md:grid-cols-3 md:gap-5 md:p-5">
              <div className="min-h-[280px]">
                <GanttPane />
              </div>
              <div className="min-h-[280px]">
                <HousekeepingPane />
              </div>
              <div className="min-h-[280px]">
                <AnalyticsPane />
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* CTA strip */}
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <Button size="lg" asChild>
            <Link href={ctaHref}>
              {ctaLabel}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <p className="text-xs text-[var(--text-tertiary)]">
            Eight subroutes wired: reservations, housekeeping, analytics, channels, guests, messages, properties, settings.
          </p>
        </div>
      </div>
    </section>
  );
}
