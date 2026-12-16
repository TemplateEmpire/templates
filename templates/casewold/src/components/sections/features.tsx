/*
 * DEMO_CONTENT
 * Feature highlights — replace copy and icons before publishing.
 *
 * The mapped bento cards keep their staggered CSS `animationDelay` pattern —
 * per-item <RevealOnScroll> would lose the cohesive stagger on the desktop
 * Motion branch. `AmbientGlow` is the only Client-only dependency outside
 * <RevealOnScroll> so this section remains "use client".
 */
"use client";

import {
  Briefcase,
  Clock,
  FolderOpen,
  Users,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/lib/site-config";

/* ── Bento cell content ──────────────────────────────────────────── */

/* Mini kanban — rendered inside the hero feature cell */
const KANBAN_CARDS = [
  { name: "Harrison v. Meridian Corp", type: "Litigation", deadline: "3d", urgency: "error" as const },
  { name: "Blackwood Merger: NDA & SPA", type: "Corporate", deadline: "12d", urgency: "warning" as const },
  { name: "Nguyen IP Portfolio", type: "IP", deadline: "28d", urgency: "success" as const },
];

function MiniKanban() {
  return (
    <div className="mt-4 rounded-xl border border-tint/8 bg-(--bg-deep) overflow-hidden" aria-hidden="true">
      <div className="flex items-center gap-2 border-b border-tint/6 px-3 py-2">
        <div
          className="h-2 w-2 rounded-full"
          style={{ background: "color-mix(in oklch, var(--brand-accent) 80%, transparent)" }}
        />
        <span className="text-xs font-medium text-(--text-secondary)">Active</span>
        <span className="ml-auto rounded-full border border-tint/10 bg-tint/5 px-1.5 py-0.5 text-[10px] text-(--text-tertiary)">
          {KANBAN_CARDS.length}
        </span>
      </div>
      <div className="divide-y divide-tint/5">
        {KANBAN_CARDS.map((card) => (
          <div key={card.name} className="flex items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-(--text-primary)">{card.name}</p>
              <p className="text-[11px] text-(--text-tertiary)">{card.type}</p>
            </div>
            <span
              className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold"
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
  );
}

/* Mini timer — rendered inside the Time & Billing cell */
function MiniTimer() {
  return (
    <div className="mt-4 rounded-xl border border-tint/8 bg-(--bg-deep) px-4 py-3 flex items-center gap-3" aria-hidden="true">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
        style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)" }}
      >
        <Clock className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-base font-semibold text-(--text-primary)">00:42:18</span>
          <span
            className="flex items-center gap-1 text-[11px]"
            style={{ color: "var(--severity-success)" }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--severity-success)" }}
            />
            Live
          </span>
        </div>
        <p className="truncate text-[11px] text-(--text-tertiary)">Harrison v. Meridian Corp · $285/hr</p>
      </div>
    </div>
  );
}

/* ── Feature definitions ────────────────────────────────────────── */

type BentoSize = "hero" | "wide" | "normal";

const FEATURES: {
  icon: typeof Briefcase;
  title: string;
  description: string;
  badge: string;
  size: BentoSize;
  extra?: React.ReactNode;
}[] = [
  {
    icon: Briefcase,
    title: "Matter Management",
    description:
      "Kanban pipeline with deadline countdown badges, conflict checks, and custom fields per matter type. See every open matter at a glance, sorted by urgency, not by the order you created them.",
    badge: "Core",
    size: "hero",
    extra: <MiniKanban />,
  },
  {
    icon: Clock,
    title: "Time & Billing",
    description:
      "One-click running timer with UTBMS codes and LEDES / PDF invoice export.",
    badge: "Core",
    size: "normal",
    extra: <MiniTimer />,
  },
  {
    icon: ShieldCheck,
    title: "Conflict Checking",
    description:
      "Automated conflict-of-interest checks across all matters and client relationships before intake.",
    badge: "Compliance",
    size: "normal",
  },
  {
    icon: FolderOpen,
    title: "Document Vault",
    description:
      "Upload files, version history, and matter-linked file organisation.",
    badge: "Core",
    size: "normal",
  },
  {
    icon: Bell,
    title: "Deadline Alerts",
    description:
      "Configurable advance notices for statute of limitations, court deadlines, and invoice due dates.",
    badge: "Practice",
    size: "normal",
  },
  {
    icon: Users,
    title: "Client Directory",
    description:
      "Relationship notes, conflict history, and matter count per client.",
    badge: "Core",
    size: "normal",
  },
  {
    icon: CalendarDays,
    title: "Court Calendar",
    description:
      "Deadline, hearing, and court date tracking synced to matter status with advance reminders.",
    badge: "Practice",
    size: "normal",
  },
  {
    icon: BarChart3,
    title: "Profitability Reports",
    description:
      "Revenue by client, realisation rate, utilisation gauge, and matter-level P&L. Know which matter types pay and which drain your team before you take the next engagement.",
    badge: "Analytics",
    size: "wide",
  },
];

const BADGE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Core: { bg: "bg-(--brand-accent)/10", text: "text-(--brand-accent-text)", border: "border-(--brand-accent)/20" },
  Practice: {
    bg: "[background:color-mix(in_srgb,var(--severity-info)_15%,transparent)]",
    text: "text-(--severity-info)",
    border: "[border-color:color-mix(in_srgb,var(--severity-info)_30%,transparent)]",
  },
  Analytics: {
    bg: "[background:color-mix(in_srgb,var(--severity-success)_15%,transparent)]",
    text: "text-(--severity-success)",
    border: "[border-color:color-mix(in_srgb,var(--severity-success)_30%,transparent)]",
  },
  Compliance: {
    bg: "[background:color-mix(in_srgb,var(--severity-warning)_15%,transparent)]",
    text: "text-(--severity-warning)",
    border: "[border-color:color-mix(in_srgb,var(--severity-warning)_30%,transparent)]",
  },
};

/* ── Bento size → Tailwind classes ────────────────────────────────── */
const BENTO_CLASSES: Record<BentoSize, string> = {
  hero: "md:col-span-2 lg:col-span-2 lg:row-span-2",
  wide: "md:col-span-2 lg:col-span-2",
  normal: "",
};

export function Features() {
  return (
    <section
      id="features"
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="features-heading"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.8, 0.6]} intensity={0.1} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Everything you need
          </p>
          <h2
            id="features-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            Built for how law firms{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              actually work
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            From matter intake to final invoice, {SITE_CONFIG.name} handles the entire lifecycle
            so your team can focus on clients, not admin.
          </p>
        </RevealOnScroll>

        {/* Bento grid — 4 columns on lg, 2 on md, 1 on sm */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            const badgeColor = BADGE_COLORS[feat.badge];
            const isHero = feat.size === "hero";
            return (
              <div
                key={feat.title}
                className={`animate-fade-up group relative rounded-2xl border border-tint/6 bg-(--bg-surface) p-6 transition-all duration-300 hover:border-(--brand-accent)/20 hover:bg-(--bg-elevated) ${BENTO_CLASSES[feat.size]}`}
                style={{ animationDelay: `${100 + (i % 4) * 70}ms` }}
              >
                {/* Hover glow */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: "radial-gradient(ellipse at top left, var(--brand-glow), transparent 70%)" }}
                  aria-hidden="true"
                />

                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10 border border-(--brand-accent)/15">
                    <Icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                  </div>
                  {badgeColor && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${badgeColor.bg} ${badgeColor.text} ${badgeColor.border}`}
                    >
                      {feat.badge}
                    </span>
                  )}
                </div>

                <h3
                  className={`font-semibold text-(--text-primary) ${isHero ? "mb-3 text-base" : "mb-2 text-sm"}`}
                >
                  {feat.title}
                </h3>
                <p className={`text-sm text-(--text-secondary) leading-relaxed ${isHero ? "max-w-[38ch]" : ""}`}>
                  {feat.description}
                </p>

                {feat.extra}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
