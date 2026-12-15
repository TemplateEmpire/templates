"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  Send,
  Users,
  Clock,
  Eye,
  MousePointerClick,
  ChevronRight,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import {
  fadeUp,
  staticVariants,
  useMotionSafe,
  VIEWPORT,
} from "@/lib/motion";
import { NumberTicker } from "@/components/ui/number-ticker";
import { AudienceClusterMap } from "@/components/ui/audience-cluster-map";
import { SITE_CONFIG } from "@/config/site";

/*
 * Operator console — Ember §03.5 (the kit's marquee moment).
 *
 * Merged 2026-05-29: one framed operator console walks the visitor through a
 * single campaign in three steps — Build audience → Automate & test → Prove
 * revenue. It replaces three back-to-back demo sections (the old
 * campaign-builder, the autoplay launch-day-showcase, and the dashboard-
 * preview); the browser chrome + audience console came from dashboard-preview,
 * the results inspector from launch-day, and the interactive A/B spine from
 * the original campaign-builder. The export name + section id stay
 * `CampaignBuilder` / `campaign-builder` to avoid import churn.
 *
 * Animation: interactive spine, NOT an autoplay pin.
 *   · Header + frame fade-up via Motion (motion/react), gated by useMotionSafe.
 *   · The cumulative open-rate bar draws its width via GSAP on scroll (once).
 *   · A/B open/click rates + KPI tiles count up via NumberTicker on view.
 *   · Segment / send-window / variant selection is interactive React state.
 *   · Reduced-motion: everything renders fully populated; no pin, no confetti.
 *
 * DEMO_CONTENT — segment names, subject lines, percentages and revenue
 * figures are fictional placeholders. Replace with real data before publishing;
 * the headline metrics are illustrative, not measured outcomes.
 */

interface AudienceSegment {
  id: string;
  label: string;
  size: string;
}

interface Variant {
  id: "A" | "B";
  subject: string;
  preview: string;
  openRate: number;
  clickRate: number;
}

/* Canonical audience: 12,847 contacts. Segments shared across all three steps. */
const SEGMENTS: AudienceSegment[] = [
  { id: "eng30", label: "Engaged 30d", size: "4,201" },
  { id: "vip", label: "VIP customers", size: "892" },
  { id: "cart7", label: "Cart-abandoners 7d", size: "3,217" },
  { id: "power", label: "Power users", size: "1,840" },
  { id: "trial3", label: "Trial day 3", size: "2,697" },
];

/* Lifecycle summary tiles (approximate, abbreviated). */
const STATS = [
  { label: "Engaged 30d", value: 4201, delta: "+147 today" },
  { label: "At risk", value: 1840, delta: null },
  { label: "Dormant", value: 6806, delta: null },
] as const;

const VARIANTS: Variant[] = [
  {
    id: "A",
    subject: "Spring drop: first look (24h early)",
    preview: "We pulled the new pieces aside for you. Tap to walk the lookbook.",
    openRate: 38.2,
    clickRate: 11.4,
  },
  {
    id: "B",
    subject: "You + the spring drop = early access",
    preview: "First-name preview · 24h before public. Two pieces are already low stock.",
    openRate: 47.3,
    clickRate: 14.9,
  },
];

const SEND_OPTIONS = ["Now", "Next 1h", "Tomorrow 09:00", "Smart-send"];

/* Step-3 results — exact figures (rendered as static text, not abbreviated via
 * NumberTicker, so a "results" panel reads as precise data). */
const RESULTS = [
  { label: "Sent", value: "12,847", sub: null, icon: Send, accent: false },
  { label: "Opened", value: "6,082", sub: "47.3%", icon: Eye, accent: false },
  { label: "Clicked", value: "1,541", sub: null, icon: MousePointerClick, accent: false },
  { label: "Revenue", value: "$4,827.40", sub: null, icon: TrendingUp, accent: true },
] as const;

interface VariantCardProps {
  variant: Variant;
  active: boolean;
  onSelect: () => void;
}

function VariantCard({ variant, active, onSelect }: VariantCardProps) {
  const isWinner = variant.id === "B";
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`group relative w-full rounded-xl border p-5 text-left transition-all duration-300 ${
        active
          ? "border-(--primary) bg-(--primary)/10 shadow-[0_8px_32px_var(--glow-strong)]"
          : "border-(--border) bg-(--bg) hover:border-(--muted-fg)/40"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`inline-flex size-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
            active ? "bg-(--primary) text-(--primary-fg)" : "bg-(--muted) text-(--muted-fg)"
          }`}
        >
          {variant.id}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">
          {active ? (isWinner ? "Sending · winner" : "Sending") : "Draft"}
        </span>
      </div>
      <p className="mb-1 text-sm font-semibold text-(--fg)">{variant.subject}</p>
      <p className="mb-4 line-clamp-2 text-xs text-(--muted-fg)">{variant.preview}</p>
      <div className="grid grid-cols-2 gap-3 border-t border-(--border) pt-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
            <Eye className="size-3" aria-hidden="true" />
            Open
          </div>
          <p className="font-display font-semibold text-lg tabular-nums text-(--fg)">
            <NumberTicker value={variant.openRate} suffix="%" decimals={1} duration={1.4} />
          </p>
        </div>
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
            <MousePointerClick className="size-3" aria-hidden="true" />
            Click
          </div>
          <p className="font-display font-semibold text-lg tabular-nums text-(--fg)">
            <NumberTicker value={variant.clickRate} suffix="%" decimals={1} duration={1.6} />
          </p>
        </div>
      </div>
    </button>
  );
}

/* Step header — number badge + title + one-line copy. */
function StepHeader({ n, title, copy }: { n: string; title: string; copy: string }) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--primary)/10 font-mono text-sm font-bold text-(--primary)">
        {n}
      </span>
      <div>
        <h3 className="font-display text-xl font-bold tracking-tight text-(--fg) sm:text-2xl">
          {title}
        </h3>
        <p className="mt-1 text-sm text-(--muted-fg) text-pretty sm:text-base">{copy}</p>
      </div>
    </div>
  );
}

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function CampaignBuilder() {
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const safe = useMotionSafe();
  const headVars = safe ? fadeUp : staticVariants;
  const itemVars = safe ? fadeUp : staticVariants;

  const [activeVariant, setActiveVariant] = useState<"A" | "B">("B");
  const [activeSegment, setActiveSegment] = useState<string>("eng30");
  const [activeSendOption, setActiveSendOption] = useState<string>("Smart-send");

  /* GSAP: draw the cumulative open-rate bar to its final width on scroll. The
     fill carries its final width inline, so reduced-motion / no-JS shows it
     filled; GSAP only animates the entrance when motion is allowed. */
  useGSAP(
    () => {
      if (!safe || !barRef.current) return;
      gsap.fromTo(
        barRef.current,
        { width: "0%" },
        {
          width: "47.3%",
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: barRef.current, start: "top 85%", once: true },
        },
      );
    },
    { scope: sectionRef, dependencies: [safe] },
  );

  const activeSegmentLabel =
    SEGMENTS.find((s) => s.id === activeSegment)?.label ?? SEGMENTS[0].label;

  return (
    <section
      ref={sectionRef}
      id="campaign-builder"
      aria-labelledby="cb-heading"
      className="relative overflow-hidden bg-(--bg) px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          className="mx-auto mb-12 max-w-2xl text-center"
          variants={headVars}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
        >
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-(--primary)">
            The console
          </p>
          <h2
            id="cb-heading"
            className="mb-4 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-(--fg) text-balance sm:text-4xl lg:text-5xl"
          >
            From audience to{" "}
            <em className="not-italic text-(--primary)">attributed revenue</em>, in one
            console.
          </h2>
          <p className="text-lg text-(--muted-fg) text-pretty">
            One workspace runs the whole campaign: build the audience, A/B the message,
            and watch the revenue land, without juggling five tabs.
          </p>
        </motion.div>

        {/* Operator console frame */}
        <motion.div
          variants={itemVars}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="overflow-hidden rounded-2xl border border-(--border) bg-(--card) card-shadow-premium"
        >
          {/* Browser chrome */}
          <div className="flex items-center justify-between gap-3 border-b border-(--border) bg-(--muted) px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="size-2.5 rounded-full bg-(--destructive)/60" />
                <div className="size-2.5 rounded-full bg-(--status-bounced)/70" />
                <div className="size-2.5 rounded-full bg-(--status-clicked)/80" />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">
                {SITE_CONFIG.name}.app · campaign
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-(--muted-fg)">
              <span className="size-1.5 rounded-full bg-(--primary) animate-pulse" />
              12,847 contacts · live
            </div>
          </div>

          <div className="divide-y divide-(--border)">
            {/* ── STEP 01 — Build the audience ── */}
            <div className="p-6 sm:p-8 lg:p-10">
              <StepHeader
                n="01"
                title="Build the audience"
                copy={`Start with who. ${SITE_CONFIG.name} clusters all 12,847 contacts by lifecycle stage: the cohort you need is one click away, not one query.`}
              />
              <div className="overflow-hidden rounded-xl border border-(--border)">
                <div className="grid grid-cols-1 lg:grid-cols-3">
                  <div className="relative h-[280px] border-b border-(--border) sm:h-[340px] lg:col-span-2 lg:border-b-0 lg:border-r">
                    <AudienceClusterMap minHeightClass="min-h-0" hideLegend={false} />
                  </div>
                  <div className="grid grid-cols-3 divide-x divide-(--border) lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
                    {STATS.map((s) => (
                      <div key={s.label} className="flex flex-col justify-center px-4 py-4 lg:py-6">
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
                          {s.label}
                        </p>
                        <p
                          className="mt-1 font-display text-xl font-bold tabular-nums text-(--fg) lg:text-2xl"
                          style={{ fontFeatureSettings: '"tnum"' }}
                        >
                          <NumberTicker value={s.value} />
                          {s.delta && (
                            <span className="ml-1.5 align-middle font-mono text-[10px] font-normal text-(--primary)">
                              {s.delta}
                            </span>
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Interactive segment filter */}
              <div className="mt-5">
                <p className="mb-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">
                  <Users className="size-3" aria-hidden="true" />
                  Filter by segment
                </p>
                <ul className="flex flex-wrap gap-2">
                  {SEGMENTS.map((s) => {
                    const active = s.id === activeSegment;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => setActiveSegment(s.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                            active
                              ? "border-(--primary) bg-(--primary)/10 text-(--primary)"
                              : "border-(--border) bg-(--muted) text-(--muted-fg) hover:border-(--muted-fg)/40"
                          }`}
                        >
                          {s.label}
                          <span className="font-mono text-[10px] tabular-nums opacity-70">
                            {s.size}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* ── STEP 02 — Automate & test ── */}
            <div className="p-6 sm:p-8 lg:p-10">
              <StepHeader
                n="02"
                title="Automate & test"
                copy="Then the what. Draft two subject lines, let the numbers pick the winner, and schedule on the smart window. Every variant tested to 95% confidence before a single contact is emailed."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {VARIANTS.map((v) => (
                  <VariantCard
                    key={v.id}
                    variant={v}
                    active={v.id === activeVariant}
                    onSelect={() => setActiveVariant(v.id)}
                  />
                ))}
              </div>
              <div className="mt-5 grid items-end gap-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="mb-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">
                    <Clock className="size-3" aria-hidden="true" />
                    Send window
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {SEND_OPTIONS.map((o) => {
                      const active = o === activeSendOption;
                      return (
                        <li key={o}>
                          <button
                            type="button"
                            onClick={() => setActiveSendOption(o)}
                            aria-pressed={active}
                            className={`inline-flex items-center rounded-md border px-3 py-1.5 text-xs transition-colors ${
                              active
                                ? "border-(--primary) bg-(--primary)/10 text-(--primary)"
                                : "border-(--border) bg-(--muted) text-(--muted-fg) hover:border-(--muted-fg)/40"
                            }`}
                          >
                            {o}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <button
                  type="button"
                  className="group inline-flex items-center justify-center gap-2 rounded-lg bg-(--primary) px-4 py-2.5 text-sm font-semibold text-(--primary-fg) transition-transform duration-200 hover:scale-[1.02]"
                >
                  <Send className="size-4" aria-hidden="true" />
                  Schedule send
                  <ChevronRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* ── STEP 03 — Prove the revenue ── */}
            <div className="p-6 sm:p-8 lg:p-10">
              <StepHeader
                n="03"
                title="Prove the revenue"
                copy="Then the proof. Multi-touch attribution ties every open and click back to converted revenue, earned, not just opens logged."
              />
              <div
                className="rounded-xl border border-(--primary)/40 bg-(--card) p-5"
                style={{ boxShadow: "0 12px 48px color-mix(in oklab, var(--primary) 14%, transparent)" }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-(--primary)/30 bg-(--primary)/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-(--primary)">
                    <span className="size-1.5 rounded-full bg-(--primary) animate-pulse" />
                    Campaign live
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-(--muted-fg)">
                    Run no. 2814 · 47s ago
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {RESULTS.map((r) => (
                    <div key={r.label}>
                      <dt className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
                        <r.icon size={11} className="text-(--primary)" aria-hidden="true" />
                        {r.label}
                      </dt>
                      <dd
                        className={`font-display text-2xl font-bold tabular-nums ${
                          r.accent ? "text-(--primary)" : "text-(--fg)"
                        }`}
                        style={{ fontFeatureSettings: '"tnum"' }}
                      >
                        {r.value}
                        {r.sub && (
                          <span className="ml-1.5 align-middle font-mono text-xs font-normal text-(--muted-fg)">
                            {r.sub}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Cumulative open-rate bar */}
                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
                      <TrendingUp className="size-3" aria-hidden="true" />
                      Cumulative open rate · 24h
                    </span>
                    <span
                      className="font-display text-lg font-bold tabular-nums text-(--fg)"
                      style={{ fontFeatureSettings: '"tnum"' }}
                    >
                      47.3%
                    </span>
                  </div>
                  {/* Decorative — the 47.3% and 1h/6h/24h values are conveyed as
                      visible text above/below, so the bar is aria-hidden (WCAG 1.1.1). */}
                  <div className="h-3 overflow-hidden rounded-full bg-(--muted)" aria-hidden="true">
                    <div
                      ref={barRef}
                      className="h-full rounded-full"
                      style={{
                        width: "47.3%",
                        backgroundImage:
                          "linear-gradient(90deg, var(--primary), color-mix(in oklab, var(--primary) 60%, white))",
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-(--muted-fg)">
                    <div>1h: 12.4%</div>
                    <div>6h: 31.8%</div>
                    <div>24h: 47.3%</div>
                  </div>
                </div>

                <div className="mt-4 border-t border-(--border) pt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-(--muted-fg)">
                  Channel: email · Audience: {activeSegmentLabel} · 2026-04-30 14:02 UTC
                </div>
              </div>
            </div>
          </div>

          {/* Console close — capability proof + CTAs */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-(--border) bg-(--muted)/40 px-6 py-4 sm:flex-row">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.08em] text-(--muted-fg)">
              <span>Audit-ready reporting</span>
              <span className="hidden h-px w-5 bg-(--border) sm:inline-block" />
              <span>Auth-record monitoring</span>
              <span className="hidden h-px w-5 bg-(--border) sm:inline-block" />
              <span>Bounce categorisation</span>
            </div>
            <div className="flex items-center gap-5">
              {IS_DEMO && (
                <Link
                  href="/dashboard/"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-(--primary) transition-all hover:gap-2.5"
                >
                  See live workspace
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              <Link
                href="/docs/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-(--muted-fg) transition-colors hover:text-(--fg)"
              >
                Explore docs
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
