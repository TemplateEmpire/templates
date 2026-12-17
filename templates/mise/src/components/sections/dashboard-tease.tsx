/* DEMO_CONTENT
 * Dashboard tease — a three-pane preview of the kit's strongest asset
 * (the in-app workspace) lifted onto the homepage so a developer evaluating
 * the live demo sees Reservations / Menu / Orders without having to
 * click through the demo login.
 *
 * Each pane is a static editorial snapshot composed from the same
 * dashboard-data primitives the real routes consume — table tiles for
 * Reservations, menu cards with 86'd state for Menu, kitchen-display
 * ticket rows for Orders. No client state, no interactivity here: this
 * is the marketing-side trailer for the dashboard, not the dashboard
 * itself.
 *
 * CTA gating follows the house pattern (see layout.tsx / login/page.tsx):
 *   - demo mode                    → "Open live dashboard →"  /dashboard/
 *   - production builds (default)  → "Book a demo"            /contact/
 * The IS_DEMO flag is inlined at build time so the unselected branch
 * is dead-code-eliminated from the developer's bundle.
 *
 * Replace mock data with your real sources before publishing — the panes
 * read from src/lib/dashboard-data.ts which is the single source of truth.
 */
"use client";

import Link from "next/link";
import { ArrowRight, Flame, Soup, Wine, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { TABLES, MENU_ITEMS, ORDERS, type Table, type MenuItem, type Order } from "@/lib/dashboard-data";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// pick<T> — selects matching entries from a typed list by id; preserves
// dashboard-data as the single source of truth and gives the preview
// strong-typed entries (strict-mode safe). If a preview id is removed from
// dashboard-data, the array shrinks — preferable to a hard build failure.
function pick<T extends { id: string }>(list: readonly T[], ids: readonly string[]): T[] {
  return ids.map((id) => list.find((entry) => entry.id === id)).filter((entry): entry is T => entry !== undefined);
}

// Four tables — one per live state (seated / reserved / dirty / +one).
const RESERVATIONS_PREVIEW: Table[] = pick(TABLES, ["t1", "t3", "t4", "t5"]);

// Four menu items including one 86'd — surfaces the kit's signature toggle.
const MENU_PREVIEW: MenuItem[] = pick(MENU_ITEMS, ["mi4", "mi5", "mi3", "mi6"]);

// Three live tickets spanning new / in-progress / ready — the kitchen heartbeat.
const ORDERS_PREVIEW: Order[] = pick(ORDERS, ["#4221", "#4218", "#4216"]);

const PANES = [
  {
    eyebrow: "Reservations",
    title: "Floor plan",
    italic: "tonight",
    body: "Drag walk-ins from the queue. Tables turn colour as service moves.",
    render: () => <ReservationsPane />,
  },
  {
    eyebrow: "Menu",
    title: "Service-time",
    italic: "menu",
    body: "Toggle a course 86'd and the change propagates to every ticket and guest menu.",
    render: () => <MenuPane />,
  },
  {
    eyebrow: "Orders",
    title: "Kitchen",
    italic: "display",
    body: "Tickets routed by station, with countdown cues from the pass.",
    render: () => <OrdersPane />,
  },
] as const;

export function DashboardTease() {
  const isMotionSafe = useMotionSafe();
  const ctaHref = IS_DEMO ? "/dashboard/" : "/contact/";
  const ctaLabel = IS_DEMO ? "Open live dashboard" : "Book a demo";

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(5rem, 9vh, 9rem)", paddingBottom: "clamp(5rem, 9vh, 9rem)" }}
      aria-labelledby="dashboard-tease-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.35]} radius={[0.7, 0.55]} intensity={0.1} />
        </div>
      </div>

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <MotionDiv
          className="mx-auto mb-14 max-w-2xl text-center"
          initial={isMotionSafe ? { opacity: 0, y: 24 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-5 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)">
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
            Inside the workspace
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
          </p>
          <h2
            id="dashboard-tease-heading"
            className="mb-5 font-display tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3.2vw + 0.5rem, 3.4rem)", lineHeight: "1.08", fontWeight: 400 }}
          >
            One workspace,{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              every service
            </span>
          </h2>
          <p
            className="mx-auto font-display italic text-(--text-secondary) leading-relaxed"
            style={{ maxWidth: "44ch", fontSize: "clamp(1rem, 0.7vw + 0.6rem, 1.15rem)" }}
          >
            Reservations, the menu pass, and the kitchen display, wired together in a single shift view.
          </p>
        </MotionDiv>

        {/* Three editorial preview panes */}
        <div className="grid items-stretch gap-6 md:grid-cols-3">
          {PANES.map((pane, i) => (
            <MotionDiv
              key={pane.eyebrow}
              className="relative flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface) shadow-premium-2"
              initial={isMotionSafe ? { opacity: 0, y: 22 } : undefined}
              whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Pane visual */}
              <div className="relative border-b border-white/6 bg-(--bg-deep) p-5" aria-hidden="true">
                {pane.render()}
              </div>

              {/* Pane caption */}
              <div className="flex flex-1 flex-col gap-2 px-5 py-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
                  {pane.eyebrow}
                </p>
                <h3
                  className="font-display text-(--text-primary)"
                  style={{ fontSize: "1.25rem", fontWeight: 500, lineHeight: "1.15" }}
                >
                  {pane.title}{" "}
                  <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
                    {pane.italic}
                  </span>
                </h3>
                <p
                  className="font-display italic text-(--text-secondary) leading-relaxed"
                  style={{ fontSize: "0.95rem" }}
                >
                  {pane.body}
                </p>
              </div>
            </MotionDiv>
          ))}
        </div>

        {/* CTA — gated by IS_DEMO. Demo opens the live dashboard, developer
         * builds route to /contact for a booked walkthrough. */}
        <MotionDiv
          className="mt-12 flex flex-col items-center gap-3"
          initial={isMotionSafe ? { opacity: 0, y: 16 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <Button size="lg" asChild>
            <Link href={ctaHref}>
              {ctaLabel}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <p className="text-[11px] uppercase tracking-[0.18em] text-(--text-tertiary)">
            {IS_DEMO
              ? "Reservations · Menu · Kitchen display · Inventory · Staff · Analytics"
              : "Thirty-minute walkthrough · live floor plan · your venue's data"}
          </p>
        </MotionDiv>
      </div>
    </section>
  );
}

/* ─── Reservations pane ────────────────────────────────────────────
 * Four-tile floor-plan snapshot — one tile per live state (seated /
 * reserved / available / dirty) so the colour grammar is legible at a
 * glance. Mirrors InteractiveFloorPlan's state palette. */
function ReservationsPane() {
  const STATE_COLOR: Record<Table["state"], { fg: string; bg: string; label: string }> = {
    seated:    { fg: "var(--severity-warning)", bg: "color-mix(in srgb, var(--severity-warning) 18%, transparent)", label: "Seated"    },
    reserved:  { fg: "var(--severity-info)",    bg: "color-mix(in srgb, var(--severity-info) 18%, transparent)",    label: "Reserved"  },
    available: { fg: "var(--severity-success)", bg: "color-mix(in srgb, var(--severity-success) 18%, transparent)", label: "Available" },
    dirty:     { fg: "var(--text-tertiary)",    bg: "color-mix(in srgb, var(--text-tertiary) 12%, transparent)",    label: "Bussing"   },
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-(--text-tertiary)">
        <span>Tonight · 19:42</span>
        <span>12 tables</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {RESERVATIONS_PREVIEW.map((t) => {
          const c = STATE_COLOR[t.state];
          return (
            <div
              key={t.id}
              className="flex flex-col gap-1 rounded-lg border p-2.5"
              style={{ borderColor: `color-mix(in srgb, ${c.fg} 25%, transparent)`, background: c.bg }}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-display text-(--text-primary)" style={{ fontSize: "0.95rem", fontWeight: 500 }}>
                  {t.label}
                </span>
                <span className="text-[10px] text-(--text-tertiary)">{t.capacity} top</span>
              </div>
              <span
                className="inline-flex w-fit items-center rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
                style={{ color: c.fg, background: `color-mix(in srgb, ${c.fg} 12%, transparent)` }}
              >
                {c.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Menu pane ────────────────────────────────────────────────────
 * Four-item menu strip with one item shown 86'd (strikethrough + dim).
 * The 86'd toggle is the kit's signature interaction; surfacing it in
 * the preview teaches the value prop without a click. */
function MenuPane() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-(--text-tertiary)">
        <span>Service · Dinner</span>
        <span>1 86&apos;d</span>
      </div>
      <ul className="flex flex-col divide-y divide-white/6">
        {MENU_PREVIEW.map((m) => (
          <li key={m.id} className="flex items-baseline justify-between gap-3 py-2">
            <span
              className="font-display text-(--text-primary) leading-snug"
              style={{
                fontSize: "0.95rem",
                fontWeight: 400,
                opacity: m.is86d ? 0.45 : 1,
                textDecoration: m.is86d ? "line-through" : "none",
              }}
            >
              {m.name}
            </span>
            {m.is86d ? (
              <span
                className="inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--severity-error)",
                  background: "color-mix(in srgb, var(--severity-error) 12%, transparent)",
                }}
              >
                86&apos;d
              </span>
            ) : (
              <span
                className="shrink-0 font-display text-(--text-secondary)"
                style={{ fontSize: "0.95rem" }}
              >
                {m.price}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─── Orders pane ──────────────────────────────────────────────────
 * Three kitchen-display tickets — one new, one in-progress, one ready.
 * Countdown colour cue mirrors KitchenDisplayBoard: warning at 6+ min,
 * error at 12+ min. Station icon hints at the multi-station routing. */
function OrdersPane() {
  const STATION_ICON = {
    Grill: Flame,
    Larder: Soup,
    Drinks: Wine,
    Pastry: AlertTriangle,
  } as const;

  function elapsedColor(min: number): string {
    if (min >= 12) return "var(--severity-error)";
    if (min >= 6) return "var(--severity-warning)";
    return "var(--severity-success)";
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-(--text-tertiary)">
        <span>Kitchen · Live</span>
        <span>{ORDERS_PREVIEW.length} tickets</span>
      </div>
      <ul className="flex flex-col gap-2">
        {ORDERS_PREVIEW.map((o) => {
          const Icon = STATION_ICON[o.stations[0] as keyof typeof STATION_ICON] ?? Flame;
          const fg = elapsedColor(o.elapsedMinutes);
          return (
            <li
              key={o.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/6 px-2.5 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                  style={{ background: "color-mix(in srgb, var(--brand-accent) 16%, transparent)", color: "var(--brand-accent-text)" }}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-(--text-primary) leading-tight" style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                    {o.id} · {o.table}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary) leading-tight">{o.itemCount} courses</p>
                </div>
              </div>
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                style={{ color: fg, background: `color-mix(in srgb, ${fg} 12%, transparent)` }}
              >
                {o.elapsedMinutes}m
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
