/* DEMO_CONTENT
 * Solutions page — vertical use cases for Mise Food & Beverage.
 * Replace headings, copy, and feature claims with your own before publishing.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Wine,
  Coffee,
  ChefHat,
  UtensilsCrossed,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Solutions",
  description: `${SITE_CONFIG.name} for full-service restaurants, bars and cocktail venues, cafés and bistros, and ghost kitchens.`,
};

const SOLUTIONS = [
  {
    icon: UtensilsCrossed,
    label: "Full-service restaurants",
    headline: "Run service like the kitchen and the floor share a brain.",
    body:
      "Multi-station kitchen display routes tickets to the grill, larder, and pastry section in parallel. Floor plan shows table state and turn-time predictions in real time. Allergen tags flow from menu builder to ticket card so the chef never plates a coeliac steak with butter.",
    bullets: [
      "Floor-plan reservations with walk-in drag-to-seat",
      "Multi-station kitchen display with countdown colour cues",
      "Allergen + dietary tags on every ticket",
      "Cover heatmap by hour-of-day and day-of-week",
    ],
    audience: "70-cover bistros · 200-cover hotels · neighbourhood institutions",
  },
  {
    icon: Wine,
    label: "Bars & cocktail venues",
    headline: "From the bar back to the front bar, everything in inventory.",
    body:
      "Bar inventory tracking with par levels, supplier lookup, and a waste log. Cocktail menu with modifier sets so the bartender prints the spec sheet for every spirit. Reviews aggregator catches the 'water-down' comment before it lands publicly.",
    bullets: [
      "Cocktail menu builder with modifier sets",
      "Par-level alerts for spirits, bitters, and garnishes",
      "Waste log with reason codes (spillage / shrinkage / staff)",
      "Review aggregator across leading platforms",
    ],
    audience: "Cocktail bars · wine bars · hotel bars · members' clubs",
  },
  {
    icon: Coffee,
    label: "Cafés & bistros",
    headline: "All-day service, pared back to one screen.",
    body:
      "Single-station kitchen display for the all-day pass. Walk-in seating with quick-turn tables for breakfast and lunch covers; reservations for dinner service. Menu builder keeps allergen tags and 86'd items in sync across all periods.",
    bullets: [
      "Quick-turn floor plan for breakfast and lunch",
      "Menu builder with allergens and 86'd toggle",
      "Single-station kitchen display optimised for the all-day pass",
      "Loyalty card integration via POS",
    ],
    audience: "Speciality coffee · neighbourhood bistros · brunch venues",
  },
  {
    icon: ChefHat,
    label: "Ghost kitchens",
    headline: "Multi-brand routing without the chaos of multi-tab.",
    body:
      "Run several virtual brands from one kitchen. Tickets route to the right station with the brand label on every card. Hourly heatmap surfaces which dark brand pulls revenue at lunch versus dinner; staff schedule scales up and down per shift.",
    bullets: [
      "Multi-brand ticket routing with brand label per card",
      "Hourly revenue heatmap by virtual brand",
      "Lean staff scheduling for fluctuating order volume",
      "Aggregator-channel reconciliation across major delivery platforms",
    ],
    audience: "Dark kitchens · multi-brand operators · cloud kitchens",
  },
];

export default function SolutionsPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-12">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.12} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Solutions
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            One platform.{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              Four kinds of service.
            </span>
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            {SITE_CONFIG.name} adapts to how your kitchen actually runs, whether you&apos;re a
            64-cover bistro, a craft cocktail bar, a daypart café, or a multi-brand ghost kitchen.
          </p>
        </div>
      </section>

      {/* Solutions cards */}
      <section className="px-6 pb-16">
        <div className="mx-auto max-w-6xl grid gap-6 md:grid-cols-2">
          {SOLUTIONS.map((sol, i) => {
            const Icon = sol.icon;
            return (
              <div
                key={sol.label}
                className="group relative flex flex-col rounded-2xl border border-white/8 bg-(--bg-surface) p-7 transition-colors hover:border-(--brand-accent)/30"
                style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
              >
                {/* Hover glow */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: "radial-gradient(ellipse at top left, var(--brand-glow), transparent 70%)" }}
                  aria-hidden="true"
                />

                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--brand-accent)/10 border border-(--brand-accent)/15">
                    <Icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
                    {sol.label}
                  </p>
                </div>

                <h2
                  className="mb-3 font-display font-normal tracking-tight text-(--text-primary)"
                  style={{ fontSize: "clamp(1.4rem, 1.8vw + 0.4rem, 1.8rem)", lineHeight: "1.15" }}
                >
                  {sol.headline}
                </h2>

                <p className="mb-5 text-sm text-(--text-secondary) leading-relaxed">
                  {sol.body}
                </p>

                <ul className="mb-5 flex flex-col gap-2">
                  {sol.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm text-(--text-secondary)">
                      <span
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                        style={{ background: "var(--brand-accent)" }}
                        aria-hidden="true"
                      />
                      {b}
                    </li>
                  ))}
                </ul>

                <p className="mt-auto pt-4 border-t border-white/6 text-[11px] uppercase tracking-wider text-(--text-tertiary)">
                  Built for: <span className="text-(--text-secondary) normal-case tracking-normal">{sol.audience}</span>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-8 text-center">
          <h2 className="mb-3 font-display text-2xl font-normal tracking-tight text-(--text-primary)">
            Not sure which fits?
          </h2>
          <p className="mb-6 text-sm text-(--text-secondary) leading-relaxed max-w-xl mx-auto">
            Talk to the team: we&apos;ll match {SITE_CONFIG.name} to your service style and walk through
            the floor plan, kitchen display, and reservation flow live.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/contact/">
                Book a walk-through
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
