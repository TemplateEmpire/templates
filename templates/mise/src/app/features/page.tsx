/* DEMO_CONTENT
 * Features page — replace copy before publishing.
 */
import {
  LayoutGrid,
  ChefHat,
  BookOpen,
  CalendarRange,
  Package,
  Users,
  Star,
  BarChart3,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Cta } from "@/components/sections/cta";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Features: Restaurant Operations",
  description:
    "Floor plan reservations, kitchen display, menu builder, inventory, staff scheduling, and analytics. Everything a venue needs to run service in one platform.",
};

const FEATURE_GROUPS = [
  {
    label: "Floor Plan",
    icon: LayoutGrid,
    headline: "Every table, one screen",
    description:
      "Drag-and-drop floor plan with table state colour, party-size badges, and predictive turn-time hints. Walk-ins drop onto open tables; no-shows release with one tap. Hostess and front-of-house work from one source of truth.",
    points: [
      "Drag-to-seat walk-ins",
      "State colour: Available · Reserved · Seated · Dirty",
      "Predictive turn-time per table",
      "Direct bookings + leading reservation platforms",
      "Waitlist queue with SMS notifications",
    ],
    reverse: false,
  },
  {
    label: "Kitchen Display",
    icon: ChefHat,
    headline: "From the pass without the paper",
    description:
      "Four-column board (New → In Progress → Ready → Served) with countdown colour cues per ticket. Multi-station routing means grill, larder, and pastry pull the right items in parallel. The bump-to-ready gesture lives where the kitchen brigade can find it.",
    points: [
      "Multi-station routing (Grill / Larder / Pastry / Drinks)",
      "Countdown colour cues (green → amber → red)",
      "Allergen + dietary flags surfaced on every ticket",
      "Recall and replate flow",
      "Sub-second sync between floor plan and kitchen",
    ],
    reverse: true,
  },
  {
    label: "Menu Builder",
    icon: BookOpen,
    headline: "Menu, modifiers, and 86's: in one place",
    description:
      "Items grouped by category with full modifier sets, allergen badges, and a one-tap 86'd toggle that flows to every ticket and every guest-facing menu in real time.",
    points: [
      "Categories, modifiers, allergens, dietary tags",
      "86'd toggle flows to ticket + reservation widget",
      "Live item count and availability display",
    ],
    reverse: false,
  },
  {
    label: "Reservations",
    icon: CalendarRange,
    headline: "Every channel, one inbox",
    description:
      "Direct bookings and leading reservation platforms land on one floor plan. Lead-time data and no-show tracking help you understand which channels fill covers and which leave tables empty.",
    points: [
      "Direct bookings + third-party reservation integrations",
      "Unified floor plan across all booking sources",
      "No-show tracking and table-release flow",
      "Confirmation cadence (booking + 24h + 2h SMS)",
      "Deposit policy by party size and daypart",
    ],
    reverse: true,
  },
  {
    label: "Inventory & Waste",
    icon: Package,
    headline: "Stock, par, and the waste log",
    description:
      "Track every item against par level. Waste log captures spillage, shrinkage, and 86'd deliveries with reason codes. Supplier links live next to each item so reorders take seconds.",
    points: [
      "Par-level alerts with low-stock badges",
      "Waste log with reason codes",
      "Supplier directory and reorder shortcuts",
      "Stock movement history per item",
    ],
    reverse: false,
  },
  {
    label: "Staff Scheduling",
    icon: Users,
    headline: "Shifts, swaps, and labour cost",
    description:
      "Weekly shift calendar with role-colour bands (FOH / BOH / Mgmt). Labour-cost-vs-revenue indicator surfaces before you publish the rota. Shift-swap requests route through the GM with one approval.",
    points: [
      "Role-colour bands (FOH / BOH / Mgmt)",
      "Labour-cost ratio per shift and per service",
      "Shift-swap request flow",
      "Holiday and time-off tracking",
      "Per-staff role rates and overtime rules",
    ],
    reverse: true,
  },
  {
    label: "Analytics",
    icon: BarChart3,
    headline: "Cover throughput, plain and simple",
    description:
      "Covers per day, revenue heatmap (hour-of-day × day-of-week), table-utilisation rate, and average-spend-per-head. The lens that turns service into a P&L conversation, not a feeling.",
    points: [
      "Cover and revenue trends by daypart",
      "Hour-of-day × day-of-week revenue heatmap",
      "Table-utilisation rate",
      "Avg spend per head and per cover",
      "Multi-venue benchmarking (Multi-site plan)",
    ],
    reverse: false,
  },
];

const EXTRAS = [
  { icon: ShieldCheck, title: "Allergen tracking",  description: "Allergen tags from menu builder to ticket card to guest-facing menu." },
  { icon: Star,        title: "Review aggregator",  description: "Leading review platforms in one inbox with sentiment scoring and reply composer." },
  { icon: Bell,        title: "POS integrations",   description: "Major POS systems via their published APIs. Tickets, menu, and stock sync both ways." },
  { icon: Users,       title: "Multi-venue rollouts", description: "Central menu sync, group reporting, role-based access. Scales from 1 venue to 100+." },
];

export default function FeaturesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-20">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.15} />
          </div>
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Features
          </p>
          <h1
            className="mb-6 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2.2rem, 4vw + 1rem, 4rem)" }}
          >
            Built for how a service{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              actually runs
            </span>
          </h1>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(1rem, 1.5vw + 0.4rem, 1.2rem)" }}>
            Every feature in {SITE_CONFIG.name} is designed around real workflows in real kitchens, not the assumptions of software developers.
          </p>
        </div>
      </section>

      {/* Feature groups */}
      <div className="mx-auto max-w-6xl px-6" style={{ paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
        {FEATURE_GROUPS.map((group, i) => {
          const Icon = group.icon;
          return (
            <div
              key={group.label}
              className={`mb-24 grid gap-12 md:grid-cols-2 md:gap-20 items-center ${group.reverse ? "md:[direction:rtl]" : ""}`}
            >
              <div className={group.reverse ? "[direction:ltr]" : ""}>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--brand-accent)/20 bg-(--brand-accent)/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-(--brand-accent-text)">
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {group.label}
                </div>
                <h2
                  className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
                  style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.5rem, 2.25rem)" }}
                >
                  {group.headline}
                </h2>
                <p className="mb-6 text-(--text-secondary) leading-relaxed">{group.description}</p>
                <ul className="flex flex-col gap-3">
                  {group.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: "var(--brand-accent)" }}
                        aria-hidden="true"
                      />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual mockup panel */}
              <div className={`rounded-2xl border border-white/6 bg-(--bg-surface) p-6 ${group.reverse ? "[direction:ltr]" : ""}`}>
                <div className="flex items-center gap-2 mb-4">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)", border: "1px solid var(--brand-accent)" }}
                  >
                    <Icon className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-(--text-primary)">{group.label}</span>
                </div>
                {/* Feature number indicator */}
                <div className="rounded-xl border border-white/5 bg-(--bg-deep) p-4">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {[0, 1, 2].map((j) => (
                      <div
                        key={j}
                        className="rounded-lg border border-white/5 p-3"
                        style={{ background: j === 0 ? "color-mix(in oklch, var(--brand-accent) 8%, transparent)" : "transparent" }}
                      >
                        <div
                          className="h-2 rounded-full mb-2 w-full"
                          style={{ background: j === 0 ? "color-mix(in oklch, var(--brand-accent) 40%, transparent)" : "color-mix(in oklch, var(--text-tertiary) 20%, transparent)" }}
                        />
                        <div
                          className="h-1.5 rounded-full w-2/3"
                          style={{ background: "color-mix(in oklch, var(--text-tertiary) 15%, transparent)" }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {group.points.slice(0, 3).map((pt, j) => (
                      <div key={j} className="flex items-center gap-2 text-xs text-(--text-secondary)">
                        <div
                          className="h-4 w-4 shrink-0 rounded-full flex items-center justify-center"
                          style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)" }}
                          aria-hidden="true"
                        >
                          <div
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: "var(--brand-accent)" }}
                          />
                        </div>
                        <span className="truncate">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-3 text-right">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-(--brand-accent-text)">
                    Feature {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extras grid */}
      <section
        className="px-6"
        style={{ paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
        aria-labelledby="extras-heading"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="extras-heading"
            className="mb-10 text-center font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.5rem, 2.25rem)" }}
          >
            And much more
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/6 bg-(--bg-surface) p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10 border border-(--brand-accent)/15">
                  <Icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                </div>
                <h3 className="mb-1 text-sm font-semibold text-(--text-primary)">{title}</h3>
                <p className="text-xs text-(--text-secondary) leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Cta />
      <Footer />
    </main>
  );
}
