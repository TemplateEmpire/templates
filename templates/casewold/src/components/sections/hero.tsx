/* DEMO_CONTENT
 * Hero section for Casewold kit.
 * Replace headline, CTA copy, and firm logos before publishing.
 *
 * All entry animations on this section are CSS-driven (`animate-fade-up`,
 * `animate-scale-in` in globals.css). The previous Motion-based entry
 * choreography pulled the ~120 KB Motion runtime into the above-the-fold
 * critical path; the CSS equivalents start at CSS-load time instead of
 * post-hydration, so LCP fires earlier and the bundle stays lighter.
 *
 * `prefers-reduced-motion: reduce` cancels every entry animation at the
 * CSS layer (see `globals.css`). No JS gate required.
 */
import Link from "next/link";
import { ArrowRight, Scale, Clock, FileText, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const PRACTICE_AREAS = [
  "Litigation",
  "Corporate",
  "Family",
  "Property",
  "Employment",
  "Private client",
];

const MATTERS = [
  { name: "Harrison v. Meridian Corp", type: "Commercial Litigation", deadline: "3 days", urgency: "error" as const, attorney: "J. Okafor", status: "Trial Prep" },
  { name: "Blackwood Merger: NDA & SPA", type: "Corporate M&A", deadline: "12 days", urgency: "warning" as const, attorney: "N. Christodoulou", status: "Drafting" },
  { name: "Estate of R. Holloway", type: "Probate", deadline: "28 days", urgency: "info" as const, attorney: "P. Sharma", status: "Review" },
];

const ACTIVITY = [
  { color: "var(--brand-accent-text)", text: "J. Okafor logged 2.5h: Harrison v. Meridian Corp", time: "5m ago" },
  { color: "var(--severity-success)", text: "Invoice #1042 · $4,850 sent to Nguyen IP Portfolio", time: "1h ago" },
  { color: "var(--severity-info)", text: "NDA_Executed_Blackwood.pdf uploaded", time: "3h ago" },
];

const SIDEBAR_NAV = ["Overview", "Matters", "Time", "Billing", "Documents", "Contacts", "Calendar", "Reports"];

export function Hero() {
  return (
    <section
      className="relative overflow-hidden min-h-svh pt-16"
      aria-labelledby="hero-heading"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.25, 0.4]} radius={[0.6, 0.5]} intensity={0.16} />
        </div>
        <div className="dark:hidden absolute top-1/3 left-0 h-[500px] w-[600px] rounded-full bg-(--brand-accent) opacity-[0.06] blur-[140px]" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div
          className="grid lg:grid-cols-[1fr_55%] lg:items-center lg:gap-10"
          style={{ minHeight: "calc(100svh - 4rem)" }}
        >
          {/* ── Left: text column ─────────────────────────────────── */}
          <div className="py-16 lg:py-20">
            {/* Eyebrow */}
            <div
              className="animate-fade-up mb-6 mt-2 inline-flex items-center gap-2 rounded-full border border-(--brand-accent)/20 bg-(--brand-accent)/8 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)"
              style={{ animationDelay: "50ms" }}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              Legal Practice Management
            </div>

            {/* Headline — staggered in 3 chunks */}
            <h1
              id="hero-heading"
              className="mb-5 font-display font-normal tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(2.75rem, 4vw + 1rem, 5rem)", lineHeight: "1.05" }}
            >
              <span className="animate-fade-up inline-block" style={{ animationDelay: "150ms" }}>
                Every matter.{" "}
              </span>
              <span
                className="animate-fade-up inline-block italic"
                style={{ animationDelay: "280ms", color: "var(--brand-accent-text)" }}
              >
                Every minute.
              </span>
              <span className="animate-fade-up inline-block" style={{ animationDelay: "410ms" }}>
                {" "}Managed.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className="animate-fade-up mb-10 text-(--text-secondary) leading-relaxed"
              style={{
                animationDelay: "500ms",
                maxWidth: "56ch",
                fontSize: "clamp(1.05rem, 1.2vw + 0.5rem, 1.2rem)",
              }}
            >
              {SITE_CONFIG.name} brings matter tracking, time billing, document vault,
              and client management into one beautifully unified workspace.
            </p>

            {/* CTAs */}
            <div
              className="animate-fade-up mb-10 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "600ms" }}
            >
              <Button size="lg" asChild>
                <Link href="/register/">
                  Start free trial
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/#features">See how it works</Link>
              </Button>
            </div>

            {/* Practice areas */}
            <p
              className="animate-fade-up mb-4 text-xs font-medium uppercase tracking-[0.16em] text-(--text-tertiary)"
              style={{ animationDelay: "720ms" }}
            >
              For every practice area
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {PRACTICE_AREAS.map((name, i) => (
                <span
                  key={name}
                  className="animate-fade-up text-[10px] font-medium uppercase tracking-[0.18em] text-(--text-secondary)"
                  style={{ animationDelay: `${780 + i * 40}ms` }}
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          {/* ── Right: product visual (desktop only) ──────────────── */}
          <div className="hidden lg:block self-center" aria-hidden="true">
            <div
              className="animate-scale-in relative overflow-hidden rounded-xl border border-tint/10 bg-(--bg-surface) shadow-2xl"
              style={{
                animationDelay: "250ms",
                aspectRatio: "16 / 11",
                maxHeight: "clamp(480px, 60vh, 640px)",
                width: "100%",
              }}
            >
              <div
                className="absolute left-0 top-0 flex flex-col [--fit:clamp(0.82,calc(100vw/1506px),1)]"
                style={{
                  // Undo the scale in the box size so the mock always fills its frame.
                  width: "calc(100% / var(--fit))",
                  height: "calc(100% / var(--fit))",
                  transformOrigin: "top left",
                  transform: "scale(var(--fit))",
                }}
              >
                {/* Browser chrome */}
                <div
                  className="animate-fade-in flex shrink-0 items-center gap-3 border-b border-tint/8 bg-(--bg-elevated) px-4 py-2.5"
                  style={{ animationDelay: "400ms" }}
                >
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                    <div className="h-2.5 w-2.5 rounded-full bg-tint/15" />
                  </div>
                  <div className="mx-3 flex h-[22px] max-w-[240px] flex-1 items-center rounded-md bg-tint/5 px-3">
                    <span className="truncate text-[11px] text-(--text-tertiary)">app.casewold.example/dashboard/matters</span>
                  </div>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/20">
                    <span className="text-[10px] font-semibold" style={{ color: "var(--brand-accent-text)" }}>JS</span>
                  </div>
                </div>

                {/* Dashboard body */}
                <div className="flex flex-1 overflow-hidden">
                  {/* Sidebar */}
                  <div className="flex w-[152px] shrink-0 flex-col gap-0.5 overflow-hidden border-r border-tint/6 bg-(--bg-elevated) p-3">
                    <div
                      className="animate-fade-up mb-4 flex items-center gap-2 px-2 py-1.5"
                      style={{ animationDelay: "500ms" }}
                    >
                      <Scale className="h-4 w-4 shrink-0" style={{ color: "var(--brand-accent-text)" }} />
                      <span className="text-sm font-semibold text-(--text-primary)">{SITE_CONFIG.name}</span>
                    </div>
                    {SIDEBAR_NAV.map((item, i) => (
                      <div
                        key={item}
                        className={`animate-fade-up flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${i === 1 ? "font-medium" : "text-(--text-secondary)"}`}
                        style={{
                          animationDelay: `${580 + i * 40}ms`,
                          ...(i === 1
                            ? { background: "color-mix(in oklch, var(--brand-accent) 12%, transparent)", color: "var(--brand-accent-text)" }
                            : {}),
                        }}
                      >
                        <div
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: i === 1 ? "var(--brand-accent)" : "currentColor", opacity: i === 1 ? 1 : 0.25 }}
                        />
                        {item}
                      </div>
                    ))}
                  </div>

                  {/* Main content */}
                  <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                    {/* Page header + KPI chips */}
                    <div className="flex shrink-0 items-center justify-between border-b border-tint/6 px-5 py-3">
                      <div className="animate-fade-up" style={{ animationDelay: "550ms" }}>
                        <p className="text-sm font-semibold text-(--text-primary)">Active Matters</p>
                        <p className="mt-0.5 text-xs text-(--text-tertiary)">4 open · 2 need attention</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[
                          { icon: FileText, val: "24", label: "Matters" },
                          { icon: Clock, val: "38.5h", label: "Week" },
                          { icon: Users, val: "17", label: "Clients" },
                          { icon: BarChart3, val: "$285/h", label: "Rate" },
                        ].map(({ icon: Icon, val, label }, i) => (
                          <div
                            key={label}
                            className="animate-fade-up flex min-w-[46px] flex-col items-center rounded-lg border border-tint/6 bg-(--bg-deep) px-2 py-1.5"
                            style={{ animationDelay: `${700 + i * 60}ms` }}
                          >
                            <div className="mb-0.5 flex items-center gap-1">
                              <Icon className="h-3 w-3 text-(--text-tertiary)" />
                              <span className="text-xs font-semibold text-(--text-primary)">{val}</span>
                            </div>
                            <span className="text-[10px] text-(--text-tertiary)">{label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Running timer */}
                    <div
                      className="animate-fade-up mx-4 mt-3 flex shrink-0 items-center gap-3 rounded-xl border border-tint/8 bg-(--bg-deep) px-4 py-2.5"
                      style={{ animationDelay: "950ms" }}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)" }}
                      >
                        <Clock className="h-3.5 w-3.5" style={{ color: "var(--brand-accent-text)" }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-base font-semibold text-(--text-primary)">00:42:18</span>
                          <span className="flex items-center gap-1 text-[11px]" style={{ color: "var(--severity-success)" }}>
                            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: "var(--severity-success)" }} />
                            Live
                          </span>
                        </div>
                        <p className="truncate text-xs text-(--text-tertiary)">Harrison v. Meridian Corp · $285/hr</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-(--text-primary)">$120.85</p>
                        <p className="text-[11px] text-(--text-tertiary)">billed today</p>
                      </div>
                    </div>

                    {/* Matter cards */}
                    <div className="mx-4 mt-3 flex shrink-0 flex-col gap-2">
                      {MATTERS.map((m, i) => (
                        <div
                          key={m.name}
                          className="animate-fade-up rounded-xl border border-tint/6 bg-(--bg-surface) px-4 py-2.5"
                          style={{ animationDelay: `${1050 + i * 80}ms` }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-(--text-primary)">{m.name}</p>
                              <p className="mt-0.5 text-xs text-(--text-tertiary)">{m.type} · {m.attorney}</p>
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span
                                className="rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  color: `var(--severity-${m.urgency})`,
                                  background: `color-mix(in srgb, var(--severity-${m.urgency}) 10%, transparent)`,
                                  borderColor: `color-mix(in srgb, var(--severity-${m.urgency}) 25%, transparent)`,
                                }}
                              >
                                {m.deadline}
                              </span>
                              <span className="text-[11px] text-(--text-tertiary)">{m.status}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Recent activity */}
                    <div className="mx-4 mt-3 flex-1 overflow-hidden">
                      <p
                        className="animate-fade-up mb-2 text-[11px] font-semibold uppercase tracking-widest text-(--text-tertiary)"
                        style={{ animationDelay: "1300ms" }}
                      >
                        Recent activity
                      </p>
                      <div className="overflow-hidden rounded-xl border border-tint/6 bg-(--bg-surface) divide-y divide-tint/5">
                        {ACTIVITY.map(({ color, text, time }, i) => (
                          <div
                            key={text}
                            className="animate-fade-up flex items-center gap-3 px-3 py-2.5"
                            style={{ animationDelay: `${1380 + i * 70}ms` }}
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
                            <p className="min-w-0 flex-1 truncate text-xs text-(--text-secondary)">{text}</p>
                            <span className="shrink-0 text-[10px] text-(--text-tertiary)">{time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-(--bg-deep) to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
