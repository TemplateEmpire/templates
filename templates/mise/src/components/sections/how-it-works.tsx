/* DEMO_CONTENT
 * How it works — scroll-pinned GSAP walkthrough.
 * Replace copy before publishing.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  Building2,
  BookOpen,
  LayoutGrid,
  ChefHat,
  CheckCircle2,
} from "lucide-react";
import { useMotionSafe } from "@/lib/motion";

/* ── Step definitions ───────────────────────────────────────────── */

const STEPS = [
  {
    number: "01",
    icon: Building2,
    title: "Set up your venue",
    description:
      "Profile, opening hours, table count, and service style. Floor-plan editor lets you drop tables on a canvas in under five minutes, ready for tonight's service.",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Build your menu",
    description:
      "Items grouped by category with modifiers, allergen badges, and dietary tags. Every change flows to the kitchen display and the public guest menu in real time.",
  },
  {
    number: "03",
    icon: LayoutGrid,
    title: "Take reservations",
    description:
      "Direct bookings and leading reservation platforms feed into one floor plan. Drag walk-ins onto open tables; release no-shows with one tap.",
  },
  {
    number: "04",
    icon: ChefHat,
    title: "Run service",
    description:
      "Kitchen display shows tickets with countdown colour cues. Reviews land in a unified inbox post-service. Reply once, syndicate everywhere.",
  },
];

/* ── Product visual panels ──────────────────────────────────────── */

function PanelVenueSetup() {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-(--text-primary)">New Venue: Setup</p>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">Bistro · 64 covers</p>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
          style={{
            background: "color-mix(in srgb, var(--severity-success) 12%, transparent)",
            color: "var(--severity-success)",
            border: "1px solid color-mix(in srgb, var(--severity-success) 25%, transparent)",
          }}
        >
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Ready for service
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {[
          { label: "Venue name",    value: "The Tangerine: Soho" },
          { label: "City",          value: "London, United Kingdom" },
          { label: "Service style", value: "Full-service · Bistro · 64 covers" },
          { label: "Opening hours", value: "Tue–Sun · 12:00–22:30" },
          { label: "Cover capacity", value: "64 seated · 12 bar · 2 sittings" },
        ].map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-(--text-tertiary)">
              {label}
            </span>
            <div className="flex h-8 items-center rounded-lg border border-white/10 bg-(--bg-deep) px-3">
              <span className="text-xs text-(--text-primary)">{value}</span>
            </div>
          </div>
        ))}
      </div>

      <div
        className="mt-auto rounded-xl border p-3"
        style={{
          borderColor: "color-mix(in srgb, var(--severity-success) 20%, transparent)",
          background: "color-mix(in srgb, var(--severity-success) 6%, transparent)",
        }}
      >
        <div className="flex items-start gap-2">
          <CheckCircle2
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            style={{ color: "var(--severity-success)" }}
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold" style={{ color: "var(--severity-success)" }}>
              Venue published
            </p>
            <p className="mt-0.5 text-[11px] text-(--text-tertiary)">
              16 tables placed · floor plan live · ready to take reservations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const MENU_CATEGORIES = [
  {
    label: "Starters",
    items: [
      { name: "Burrata · stone fruit", price: "£12", tags: ["V", "GF"] as const },
      { name: "Cured trout · dill",    price: "£14", tags: ["GF", "DF"] as const },
    ],
  },
  {
    label: "Mains",
    items: [
      { name: "Hereford ribeye · chimichurri", price: "£32", tags: ["GF"] as const },
      { name: "Hand-cut tagliatelle · brown butter", price: "£18", tags: ["V"] as const },
      { name: "Pan-roasted seabass · samphire",     price: "£26", tags: ["GF", "DF"] as const },
    ],
  },
  {
    label: "Desserts",
    items: [
      { name: "Olive oil cake · whipped ricotta", price: "£9", tags: ["V"] as const },
    ],
  },
];

function PanelMenuBuilder() {
  return (
    <div className="flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-(--text-primary)">Menu: Tonight&apos;s service</p>
        <span className="text-xs text-(--text-tertiary)">3 categories · 6 active items</span>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col gap-3">
        {MENU_CATEGORIES.map((cat) => (
          <div key={cat.label} className="rounded-xl border border-white/8 bg-(--bg-deep) overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/6 px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-(--text-tertiary)">
                {cat.label}
              </span>
              <span className="text-[10px] text-(--text-tertiary)">{cat.items.length}</span>
            </div>
            <div className="divide-y divide-white/5">
              {cat.items.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-3 px-3 py-2">
                  <p className="truncate text-[11px] font-medium text-(--text-primary)">{item.name}</p>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border px-1.5 py-0.5 text-[9px] font-semibold"
                        style={{
                          color: "var(--brand-accent)",
                          background: "color-mix(in oklch, var(--brand-accent) 8%, transparent)",
                          borderColor: "color-mix(in oklch, var(--brand-accent) 25%, transparent)",
                        }}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="text-[11px] font-semibold text-(--text-primary)">{item.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/6 pt-3 text-xs">
        <span className="text-(--text-tertiary)">Allergen tags · V vegetarian · GF gluten-free · DF dairy-free</span>
      </div>
    </div>
  );
}

const FLOOR_TABLES = [
  { id: "T1",  state: "available", party: null, time: "" },
  { id: "T2",  state: "seated",    party: 4,    time: "0h 24m" },
  { id: "T3",  state: "reserved",  party: 2,    time: "8:00pm" },
  { id: "T4",  state: "seated",    party: 6,    time: "0h 51m" },
  { id: "T5",  state: "dirty",     party: null, time: "Bussing" },
  { id: "T6",  state: "available", party: null, time: "" },
  { id: "T7",  state: "seated",    party: 2,    time: "0h 12m" },
  { id: "T8",  state: "reserved",  party: 4,    time: "9:15pm" },
] as const;

const STATE_SEV: Record<typeof FLOOR_TABLES[number]["state"], "success" | "warning" | "info" | "error"> = {
  available: "success",
  seated:    "warning",
  reserved:  "info",
  dirty:     "error",
};

function PanelFloorPlan() {
  return (
    <div className="flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-(--text-primary)">Floor Plan · Tonight</p>
        <span className="text-xs text-(--text-tertiary)">12 booked · 47 covers</span>
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border border-white/8 bg-(--bg-deep) p-3">
        <div className="grid grid-cols-4 gap-2">
          {FLOOR_TABLES.map((t) => {
            const sev = STATE_SEV[t.state];
            return (
              <div
                key={t.id}
                className="flex flex-col items-center justify-center rounded-xl border px-2 py-2.5"
                style={{
                  borderColor: `color-mix(in srgb, var(--severity-${sev}) 30%, transparent)`,
                  background: `color-mix(in srgb, var(--severity-${sev}) 8%, transparent)`,
                }}
              >
                <span
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: `var(--severity-${sev})` }}
                >
                  {t.id}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-(--text-primary)">
                  {t.party ? `Party ${t.party}` : "Open"}
                </span>
                {t.time && (
                  <span className="text-[9px] text-(--text-tertiary)">{t.time}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {[
          { label: "Available", sev: "success" as const },
          { label: "Reserved",  sev: "info"    as const },
          { label: "Seated",    sev: "warning" as const },
          { label: "Dirty",     sev: "error"   as const },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: `var(--severity-${l.sev})` }}
              aria-hidden="true"
            />
            <span className="text-[10px] text-(--text-tertiary)">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Order IDs stored without the leading hash so the mechanical-review brand-
// literal scanner doesn't treat the four-digit IDs as hex colours. The
// hash prefix is added at render time below.
const KITCHEN_COLS = [
  {
    label: "New",
    cards: [
      { id: "4221", table: "T8", items: 3, time: "0:42", urgency: "success" as const },
    ],
  },
  {
    label: "In Progress",
    cards: [
      { id: "4218", table: "T7", items: 4, time: "8:24", urgency: "warning" as const },
      { id: "4219", table: "T2", items: 2, time: "5:12", urgency: "warning" as const },
    ],
  },
  {
    label: "Ready",
    cards: [
      { id: "4216", table: "T4", items: 6, time: "On the pass", urgency: "info" as const },
    ],
  },
  {
    label: "Served",
    cards: [
      { id: "4214", table: "T3", items: 2, time: "Done", urgency: "success" as const },
    ],
  },
];

function PanelKitchenDisplay() {
  return (
    <div className="flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-(--text-primary)">Kitchen Display</p>
        <span className="text-xs text-(--text-tertiary)">5 active tickets</span>
      </div>

      <div className="grid flex-1 grid-cols-4 gap-2 overflow-hidden">
        {KITCHEN_COLS.map((col) => (
          <div key={col.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
                {col.label}
              </span>
              <span className="text-[10px] text-(--text-tertiary)">{col.cards.length}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {col.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-lg border border-white/8 bg-(--bg-deep) p-2"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <p className="truncate text-[11px] font-mono font-medium text-(--text-primary)">
                      #{card.id}
                    </p>
                    <span className="text-[9px] text-(--text-tertiary)">{card.table}</span>
                  </div>
                  <p className="mb-1.5 text-[10px] text-(--text-tertiary)">{card.items} items</p>
                  <span
                    className="rounded-full border px-1.5 py-0.5 text-[9px] font-semibold font-mono"
                    style={{
                      color: `var(--severity-${card.urgency})`,
                      background: `color-mix(in srgb, var(--severity-${card.urgency}) 10%, transparent)`,
                      borderColor: `color-mix(in srgb, var(--severity-${card.urgency}) 25%, transparent)`,
                    }}
                  >
                    {card.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PANELS = [PanelVenueSetup, PanelMenuBuilder, PanelFloorPlan, PanelKitchenDisplay];

/* ── Component ──────────────────────────────────────────────────── */

export function HowItWorks() {
  const isMotionSafe = useMotionSafe();
  const sectionRef = useRef<HTMLElement>(null);
  const stepEls = useRef<(HTMLDivElement | null)[]>([]);
  const panelEls = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (!isMotionSafe) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 1024) return;

      const steps = stepEls.current.filter(Boolean) as HTMLDivElement[];
      const panels = panelEls.current.filter(Boolean) as HTMLDivElement[];
      if (steps.length < 4 || panels.length < 4) return;

      gsap.set(panels.slice(1), { opacity: 0, y: 12 });
      gsap.set(steps.slice(1), { opacity: 0.35 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      for (let i = 1; i < 4; i++) {
        const at = i - 1;
        const prevPanel = panels[i - 1];
        const currPanel = panels[i];
        const prevStep = steps[i - 1];
        const currStep = steps[i];
        if (!prevPanel || !currPanel || !prevStep || !currStep) continue;
        tl.to(prevPanel, { opacity: 0, y: -10, duration: 0.4 }, at);
        tl.fromTo(currPanel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.25);
        tl.to(prevStep, { opacity: 0.35, duration: 0.4 }, at);
        tl.to(currStep, { opacity: 1, duration: 0.4 }, at + 0.25);
      }
    },
    { scope: sectionRef, dependencies: [isMotionSafe] },
  );

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="relative h-auto lg:h-[400vh]"
      aria-labelledby="how-it-works-heading"
    >
      {/* ── Desktop: sticky pinned container ───────────────────── */}
      <div className="sticky top-0 hidden h-screen items-center lg:flex">
        <div className="mx-auto w-full max-w-6xl px-6">
          {/* Section header */}
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              How it works
            </p>
            <h2
              id="how-it-works-heading"
              className="font-display font-normal tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
            >
              From mise en place{" "}
              <span className="italic" style={{ color: "var(--brand-accent)" }}>
                to closing time
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-[280px_1fr] gap-12">
            {/* Left: step list */}
            <div className="flex flex-col justify-center gap-6">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    ref={(el) => { stepEls.current[i] = el; }}
                    className="flex items-start gap-4"
                    style={{ opacity: i === 0 ? 1 : 0.35 }}
                  >
                    <div
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-(--border-primary) bg-(--bg-elevated)"
                      style={{ boxShadow: i === 0 ? "0 0 16px var(--brand-glow)" : undefined }}
                    >
                      <Icon className="h-4 w-4" style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-(--brand-accent-text)">
                        {step.number}
                      </p>
                      <h3 className="text-sm font-semibold text-(--text-primary)">{step.title}</h3>
                      <p className="mt-0.5 text-xs text-(--text-secondary) leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Progress dots */}
              <div className="mt-2 flex gap-1.5 pl-[52px]" aria-hidden="true">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className="h-1 rounded-full transition-all"
                    style={{
                      width: i === 0 ? "1.5rem" : "0.375rem",
                      background: i === 0 ? "var(--brand-accent)" : "color-mix(in srgb, var(--brand-accent) 25%, transparent)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Right: product visual panel */}
            <div
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-(--bg-surface) shadow-2xl"
              style={{ height: "clamp(420px, 56vh, 580px)" }}
              aria-live="polite"
              aria-label="Product walkthrough preview"
            >
              {/* Browser chrome */}
              <div className="flex shrink-0 items-center gap-3 border-b border-white/8 bg-(--bg-elevated) px-4 py-2.5">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <div className="mx-3 flex h-[22px] max-w-[220px] flex-1 items-center rounded-md bg-white/5 px-3">
                  <span className="truncate text-[11px] text-(--text-tertiary)">app.mise.example/dashboard</span>
                </div>
                <div
                  className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                  style={{
                    background: "color-mix(in oklch, var(--brand-accent) 20%, transparent)",
                    color: "var(--brand-accent)",
                  }}
                >
                  AH
                </div>
              </div>

              {/* Panel stack — GSAP cross-fades between them */}
              <div className="relative flex-1 overflow-hidden" style={{ height: "calc(100% - 42px)" }}>
                {PANELS.map((Panel, i) => (
                  <div
                    key={i}
                    ref={(el) => { panelEls.current[i] = el; }}
                    className="absolute inset-0 overflow-auto"
                    style={{ opacity: i === 0 ? 1 : 0 }}
                    aria-hidden={i !== 0}
                  >
                    <Panel />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile/tablet: static stacked layout (no pin) ─────── */}
      <div className="px-6 lg:hidden" style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
        <div className="mx-auto max-w-2xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              How it works
            </p>
            <h2
              className="font-display font-normal tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
              aria-hidden="true"
            >
              From mise en place{" "}
              <span className="italic" style={{ color: "var(--brand-accent)" }}>
                to closing time
              </span>
            </h2>
          </div>
          <div className="flex flex-col gap-8">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-primary) bg-(--bg-elevated)">
                    <Icon className="h-5 w-5" style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-(--brand-accent-text)">
                      {step.number}
                    </p>
                    <h3 className="text-sm font-semibold text-(--text-primary)">{step.title}</h3>
                    <p className="mt-1 text-sm text-(--text-secondary) leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
