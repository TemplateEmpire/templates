/* DEMO_CONTENT
 * How it works — scroll-pinned GSAP walkthrough.
 * Replace copy before publishing.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  UserPlus,
  FolderKanban,
  Clock4,
  FileCheck,
  CheckCircle2,
} from "lucide-react";
import { useMotionSafe } from "@/lib/motion";

/* ── Step definitions ───────────────────────────────────────────── */

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Intake a new matter",
    description:
      "Run an automated conflict check, capture client details, and open the matter in under two minutes. Custom intake forms adapt to practice area.",
  },
  {
    number: "02",
    icon: FolderKanban,
    title: "Track progress on the board",
    description:
      "Move matters through your pipeline: Intake, Active, Review, Closing. Deadline badges count down automatically so nothing slips.",
  },
  {
    number: "03",
    icon: Clock4,
    title: "Capture time as you work",
    description:
      "One-click timer runs in the background while you work. Log entries are pre-linked to the open matter and billing code.",
  },
  {
    number: "04",
    icon: FileCheck,
    title: "Invoice and close",
    description:
      "Generate LEDES or PDF invoices from logged time in one click. Track payments, send reminders, and mark matters closed.",
  },
];

/* ── Product visual panels ──────────────────────────────────────── */

function PanelIntake() {
  return (
    <div className="flex h-full flex-col p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-(--text-primary)">New Matter: Intake</p>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">Commercial Litigation</p>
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
          No conflicts found
        </div>
      </div>

      {/* Form fields */}
      <div className="flex flex-col gap-3">
        {[
          { label: "Client name", value: "Harrison Enterprises Ltd" },
          { label: "Opposing party", value: "Meridian Corp" },
          { label: "Practice area", value: "Commercial Litigation" },
          { label: "Lead attorney", value: "J. Okafor" },
          { label: "Originating partner", value: "N. Christodoulou" },
        ].map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-(--text-tertiary)">
              {label}
            </span>
            <div className="flex h-8 items-center rounded-lg border border-tint/10 bg-(--bg-deep) px-3">
              <span className="text-xs text-(--text-primary)">{value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Conflict check result */}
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
              Conflict check complete
            </p>
            <p className="mt-0.5 text-[11px] text-(--text-tertiary)">
              Checked against 847 existing matters. No conflicts detected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const BOARD_COLS = [
  {
    label: "Intake",
    cards: [
      { name: "Harrison v. Meridian", type: "Litigation", deadline: "3d", urgency: "error" as const },
    ],
  },
  {
    label: "Active",
    cards: [
      { name: "Blackwood M&A: NDA", type: "Corporate", deadline: "12d", urgency: "warning" as const },
      { name: "Nguyen IP Portfolio", type: "IP", deadline: "28d", urgency: "success" as const },
    ],
  },
  {
    label: "Review",
    cards: [
      { name: "Estate of R. Holloway", type: "Probate", deadline: "41d", urgency: "info" as const },
    ],
  },
  {
    label: "Closing",
    cards: [
      { name: "Alder Estate Trust", type: "Trust", deadline: "Done", urgency: "success" as const },
    ],
  },
];

function PanelKanban() {
  return (
    <div className="flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-(--text-primary)">Matter Pipeline</p>
        <span className="text-xs text-(--text-tertiary)">5 active · 1 closing</span>
      </div>

      <div className="grid flex-1 grid-cols-4 gap-2 overflow-hidden">
        {BOARD_COLS.map((col) => (
          <div key={col.label} className="flex flex-col gap-2">
            {/* Column header */}
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
                {col.label}
              </span>
              <span className="text-[10px] text-(--text-tertiary)">{col.cards.length}</span>
            </div>
            {/* Cards */}
            <div className="flex flex-col gap-1.5">
              {col.cards.map((card) => (
                <div
                  key={card.name}
                  className="rounded-lg border border-tint/8 bg-(--bg-deep) p-2"
                >
                  <p className="mb-1 truncate text-[11px] font-medium text-(--text-primary)">
                    {card.name}
                  </p>
                  <p className="mb-1.5 text-[10px] text-(--text-tertiary)">{card.type}</p>
                  <span
                    className="rounded-full border px-1.5 py-0.5 text-[9px] font-semibold"
                    style={{
                      color: `var(--severity-${card.urgency})`,
                      background: `color-mix(in srgb, var(--severity-${card.urgency}) 10%, transparent)`,
                      borderColor: `color-mix(in srgb, var(--severity-${card.urgency}) 25%, transparent)`,
                    }}
                  >
                    {card.deadline}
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

function PanelTimer() {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-semibold text-(--text-primary)">Time Capture</p>
        <div
          className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
          style={{
            background: "color-mix(in srgb, var(--severity-success) 12%, transparent)",
            color: "var(--severity-success)",
            border: "1px solid color-mix(in srgb, var(--severity-success) 25%, transparent)",
          }}
        >
          <span
            className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
            style={{ background: "var(--severity-success)" }}
            aria-hidden="true"
          />
          Recording
        </div>
      </div>

      {/* Active timer */}
      <div
        className="mb-5 rounded-2xl border border-tint/10 bg-(--bg-deep) px-5 py-4"
      >
        <div className="mb-1 flex items-baseline gap-3">
          <span
            className="font-mono font-semibold tracking-tight text-(--text-primary)"
            style={{ fontSize: "2.5rem" }}
            aria-label="Timer showing 1 hour 24 minutes 36 seconds"
          >
            01:24:36
          </span>
        </div>
        <p className="text-xs text-(--text-tertiary)">Harrison v. Meridian Corp · $285/hr</p>
        <p className="mt-0.5 text-xs" style={{ color: "var(--severity-success)" }}>
          $406.50 billed this session
        </p>
      </div>

      {/* Recent entries */}
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-(--text-tertiary)">
        Today&apos;s entries
      </p>
      <div className="flex flex-col gap-1.5">
        {[
          { matter: "Harrison v. Meridian Corp", code: "L110", duration: "2.5h", amount: "$712.50" },
          { matter: "Blackwood M&A: NDA", code: "A106", duration: "1.0h", amount: "$285.00" },
          { matter: "Nguyen IP Portfolio", code: "L120", duration: "0.5h", amount: "$142.50" },
        ].map((entry) => (
          <div
            key={entry.matter}
            className="flex items-center justify-between gap-3 rounded-lg border border-tint/6 bg-(--bg-deep) px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-(--text-primary)">{entry.matter}</p>
              <p className="text-[10px] text-(--text-tertiary)">{entry.code}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs font-semibold text-(--text-primary)">{entry.duration}</p>
              <p className="text-[10px] text-(--text-tertiary)">{entry.amount}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Day total */}
      <div className="mt-auto flex items-center justify-between border-t border-tint/6 pt-3">
        <span className="text-xs text-(--text-tertiary)">Day total</span>
        <span className="text-sm font-semibold text-(--text-primary)">4.0h · $1,140.00</span>
      </div>
    </div>
  );
}

function PanelInvoice() {
  return (
    <div className="flex h-full flex-col p-6">
      {/* Invoice header */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-(--text-primary)">Invoice #1043</p>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">Harrison Enterprises Ltd</p>
          <p className="text-xs text-(--text-tertiary)">Harrison v. Meridian Corp · LEDES 1998B</p>
        </div>
        <div
          className="rounded-full px-3 py-1 text-[11px] font-semibold"
          style={{
            background: "color-mix(in srgb, var(--severity-warning) 12%, transparent)",
            color: "var(--severity-warning)",
            border: "1px solid color-mix(in srgb, var(--severity-warning) 25%, transparent)",
          }}
        >
          Awaiting payment
        </div>
      </div>

      {/* Line items */}
      <div className="mb-3 rounded-xl border border-tint/8 bg-(--bg-deep) overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 border-b border-tint/6 px-4 py-2">
          {["Description", "Code", "Hours", "Amount"].map((h) => (
            <span key={h} className="text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
              {h}
            </span>
          ))}
        </div>
        {[
          { desc: "Court attendance · Meridian filing", code: "L110", hours: "3.0h", amount: "$855.00" },
          { desc: "Document review · NDA exhibits", code: "L120", hours: "2.5h", amount: "$712.50" },
          { desc: "Client consultation · strategy", code: "A106", hours: "1.0h", amount: "$285.00" },
          { desc: "Case preparation · witness prep", code: "L250", hours: "4.5h", amount: "$1,282.50" },
        ].map((row) => (
          <div key={row.desc} className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 border-b border-tint/5 px-4 py-2.5 last:border-0">
            <span className="truncate text-xs text-(--text-secondary)">{row.desc}</span>
            <span className="text-[11px] text-(--text-tertiary)">{row.code}</span>
            <span className="text-[11px] text-(--text-tertiary)">{row.hours}</span>
            <span className="text-xs font-medium text-(--text-primary)">{row.amount}</span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="flex flex-col gap-1.5 rounded-xl border border-tint/8 bg-(--bg-deep) px-4 py-3">
        {[
          { label: "Subtotal", value: "$3,135.00" },
          { label: "Disbursements", value: "$240.00" },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-xs text-(--text-tertiary)">{label}</span>
            <span className="text-xs text-(--text-secondary)">{value}</span>
          </div>
        ))}
        <div className="mt-1 flex items-center justify-between border-t border-tint/8 pt-2">
          <span className="text-sm font-semibold text-(--text-primary)">Total due</span>
          <span className="text-sm font-semibold" style={{ color: "var(--brand-accent-text)" }}>
            $3,375.00
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-auto flex gap-2 pt-3">
        <div
          className="flex-1 rounded-lg py-2 text-center text-xs font-semibold"
          style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
        >
          Send invoice
        </div>
        <div className="flex-1 rounded-lg border border-(--border-primary) py-2 text-center text-xs font-medium text-(--text-secondary)">
          Download PDF
        </div>
      </div>
    </div>
  );
}

const PANELS = [PanelIntake, PanelKanban, PanelTimer, PanelInvoice];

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

      /* Initial state — panel 0 and step 0 active, rest dim/hidden */
      gsap.set(panels.slice(1), { opacity: 0, y: 12 });
      gsap.set(steps.slice(1), { opacity: 0.85 });

      /*
       * CSS `position: sticky` on the inner div handles the visual pin.
       * GSAP scrubs the timeline only — no `pin: true` (that would add a
       * 300vh spacer on top of the 400vh section, causing a huge gap).
       * end: "bottom bottom" = when section bottom aligns with viewport
       * bottom = 300vh of scroll past the trigger start, matching 3 steps.
       */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      /* Three transitions across 3 timeline units (0→1, 1→2, 2→3) */
      for (let i = 1; i < 4; i++) {
        const at = i - 1;
        const prevPanel = panels[i - 1];
        const currPanel = panels[i];
        const prevStep = steps[i - 1];
        const currStep = steps[i];
        if (!prevPanel || !currPanel || !prevStep || !currStep) continue;
        tl.to(prevPanel, { opacity: 0, y: -10, duration: 0.4 }, at);
        tl.fromTo(currPanel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.25);
        tl.to(prevStep, { opacity: 0.85, duration: 0.4 }, at);
        tl.to(currStep, { opacity: 1, duration: 0.4 }, at + 0.25);
      }

    },
    { scope: sectionRef, dependencies: [isMotionSafe] },
  );

  return (
    <>
      {/*
       * Desktop: 400vh tall so the sticky inner has 300% scroll room.
       * Mobile/tablet (< lg): height auto so the stacked layout doesn't
       * leave a huge empty scroll gap below the visible content.
       */}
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
                From intake to invoice{" "}
                <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
                  in four steps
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
                      style={{ opacity: i === 0 ? 1 : 0.85 }}
                    >
                      <div
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-(--border-primary) bg-(--bg-elevated)"
                        style={{ boxShadow: i === 0 ? "0 0 16px var(--brand-glow)" : undefined }}
                      >
                        <Icon className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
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
                className="relative overflow-hidden rounded-2xl border border-tint/10 bg-(--bg-surface) shadow-2xl"
                style={{ height: "clamp(420px, 56vh, 580px)" }}
                aria-live="polite"
                aria-label="Product walkthrough preview"
              >
                {/* Browser chrome */}
                <div className="flex shrink-0 items-center gap-3 border-b border-tint/8 bg-(--bg-elevated) px-4 py-2.5">
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                  </div>
                  <div className="mx-3 flex h-[22px] max-w-[220px] flex-1 items-center rounded-md bg-tint/5 px-3">
                    <span className="truncate text-[11px] text-(--text-tertiary)">
                      app.casewold.example/matters
                    </span>
                  </div>
                  <div
                    className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                    style={{
                      background: "color-mix(in oklch, var(--brand-accent) 20%, transparent)",
                      color: "var(--brand-accent-text)",
                    }}
                  >
                    JS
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
                From intake to invoice{" "}
                <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
                  in four steps
                </span>
              </h2>
            </div>
            <div className="flex flex-col gap-8">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.number} className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-primary) bg-(--bg-elevated)">
                      <Icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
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
    </>
  );
}
