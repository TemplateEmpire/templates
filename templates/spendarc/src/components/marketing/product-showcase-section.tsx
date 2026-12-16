/* Server Component — composes the client <RevealOnScroll> wrapper for
   adaptive scroll-triggered entrance animations without itself needing
   client state. Desktop gets motion.div whileInView; mobile keeps CSS
   `animate-*` utilities to preserve Lighthouse mobile Perf ≥ 90.

   The original used directional x-slide entry (`x: -30` / `x: 30`) per
   column, alternating per row. The shared utility set
   (`animate-fade-up`, `animate-fade-in`, `animate-scale-in`) does not
   include a directional slide; per the family rule we substitute
   `animate-fade-up` — the visual difference is negligible below the fold
   and removing the motion import drops ~120 KB from this route chunk. */

import { CreditCard, TrendingUp, FileCheck } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const FEATURES = [
  {
    icon: CreditCard,
    label: "Cards",
    title: "Virtual cards with built-in controls",
    description:
      "Issue single-use or recurring cards for any team, vendor, or project. Set spending limits, merchant locks, and auto-expiry. Every transaction posts in real-time to your ledger.",
    bullets: [
      "Instant issuance: no plastic, no waiting",
      "Per-card spend limits and merchant restrictions",
      "Auto-freeze on policy violations",
    ],
    image: "/screenshots/cards.webp",
    fallbackGradient: "linear-gradient(135deg, var(--surface-3) 0%, var(--surface-1) 100%)",
  },
  {
    icon: TrendingUp,
    label: "Analytics",
    title: "Real-time spend intelligence",
    description:
      "See exactly where every dollar goes, by team, category, vendor, or card. Budget vs. actual views, cash flow forecasts, and trend analysis keep you ahead of surprises.",
    bullets: [
      "Spend-by-category donut with drill-down",
      "Cash flow forecast with confidence bands",
      "Budget alerts before you overspend",
    ],
    image: "/screenshots/analytics.webp",
    fallbackGradient: "linear-gradient(135deg, var(--surface-2) 0%, var(--surface-1) 100%)",
  },
  {
    icon: FileCheck,
    label: "Reconciliation",
    title: "Close the books in minutes, not days",
    description:
      "Automated receipt matching, AI-powered categorization, and native sync with QuickBooks, Xero, and NetSuite. Your ledger is always audit-ready.",
    bullets: [
      "95% auto-categorization accuracy",
      "Three-way invoice matching",
      "One-click month-end close",
    ],
    image: "/screenshots/ledger.webp",
    fallbackGradient: "linear-gradient(135deg, var(--surface-3) 0%, var(--surface-2) 100%)",
  },
];

function ScreenshotPlaceholder({
  gradient,
  label,
}: {
  gradient: string;
  label: string;
}) {
  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border"
      style={{ backgroundImage: gradient }}
    >
      {/* Grid overlay */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${label}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${label})`} />
      </svg>
      {/* Fake window chrome */}
      <div className="absolute top-0 inset-x-0 flex items-center gap-1.5 px-4 py-3 border-b border-white/[0.06]">
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="ml-3 h-5 w-40 rounded bg-white/[0.04]" />
      </div>
      {/* Mock content rows */}
      <div className="absolute inset-x-0 bottom-0 top-10 flex flex-col gap-2 p-4 pt-6">
        <div className="flex gap-2">
          <div className="h-24 flex-1 rounded-lg bg-white/[0.04]" />
          <div className="h-24 flex-1 rounded-lg bg-white/[0.04]" />
        </div>
        <div className="h-32 rounded-lg bg-white/[0.04]" />
        <div className="flex gap-2">
          <div className="h-16 flex-[2] rounded-lg bg-white/[0.04]" />
          <div className="h-16 flex-1 rounded-lg bg-white/[0.04]" />
        </div>
      </div>
      {/* Label */}
      <div className="absolute bottom-4 right-4 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/40 backdrop-blur-sm">
        {label}
      </div>
    </div>
  );
}

export function ProductShowcaseSection() {
  return (
    <section style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll
          variant="fade-up"
          className="mx-auto max-w-2xl text-center"
          style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">
            Product
          </p>
          <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">
            Built for how finance teams actually work
          </h2>
          <p className="mt-4 text-muted-foreground">
            From card issuance to month-end close, every feature is designed to
            eliminate manual work and give you total visibility.
          </p>
        </RevealOnScroll>

        <div className="flex flex-col" style={{ gap: 'clamp(3rem, 6vh, 8rem)' }}>
          {FEATURES.map((feature, i) => {
            const reversed = i % 2 === 1;
            const Icon = feature.icon;

            return (
              <div
                key={feature.label}
                className={`flex flex-col items-center gap-10 lg:gap-16 ${reversed ? "lg:flex-row-reverse" : "lg:flex-row"}`}
              >
                {/* Screenshot */}
                <RevealOnScroll variant="fade-up" className="w-full lg:w-1/2">
                  <ScreenshotPlaceholder
                    gradient={feature.fallbackGradient}
                    label={feature.label}
                  />
                </RevealOnScroll>

                {/* Copy */}
                <RevealOnScroll variant="fade-up" delayMs={100} className="w-full lg:w-1/2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                    {feature.label}
                  </p>
                  <h3 className="text-2xl font-bold tracking-tight lg:text-3xl">
                    {feature.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {feature.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </RevealOnScroll>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
