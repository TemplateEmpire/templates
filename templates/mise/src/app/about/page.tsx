/* DEMO_CONTENT
 * Sample about-page content for Mise Food & Beverage kit.
 * Replace all text, team members, and company details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ChefHat, Heart, Shield, Globe, Sparkles, Target, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `Hospitality software that thinks like a chef. ${SITE_CONFIG.name} is built for the people who run service.`,
};

const STATS = [
  { value: "8,000+", label: "venues on the platform" },
  { value: "25M+",   label: "covers served per year" },
  { value: "60+",    label: "countries" },
  { value: "1.2M+",  label: "reservations a month" },
];

const VALUES = [
  { icon: ChefHat,   title: "Service first",          description: "We build for the team on the floor and in the kitchen, not the executive boardroom. Every feature has to survive a Saturday at 8pm." },
  { icon: Shield,    title: "Guest data is sacred",   description: "Diner contact, dietary preferences, and stay history are encrypted at rest and in transit. We never sell, share, or train on guest data." },
  { icon: Heart,     title: "Hospitality is craft",   description: "We treat the menu builder, the floor plan, and the kitchen display the way our customers treat their food: thoughtful, refined, intentional." },
  { icon: Globe,     title: "Built for every kitchen", description: "From a 30-cover bistro to a multi-brand ghost kitchen, the same workflow scales without ceremony." },
  { icon: Sparkles,  title: "Quiet software",         description: "The best tools disappear into the work. Our product team measures success by how rarely you have to think about us during service." },
  { icon: Target,    title: "Outcomes over features", description: "We track no-show reduction, cover throughput, and labour-cost ratio. If a feature doesn't move one of those, it doesn't ship." },
];

const TEAM = [
  { name: "Sofia Lambert",     role: "CEO & Co-founder",        bio: "Twenty years across Michelin kitchens and hospitality consulting. Believes software should respect the way service actually runs." },
  { name: "Marcus Reid",       role: "CTO & Co-founder",        bio: "Built distributed systems for two POS companies before Mise. Obsessed with sub-second sync between kitchen display and floor plan." },
  { name: "Linnea Forsberg",   role: "VP of Product",           bio: "Former GM of a 200-cover restaurant group. Now spends her time turning operator pain points into one-tap workflows." },
  { name: "Niko Tanaka",       role: "Head of Engineering",     bio: "Loves event-sourced architectures and clean ticket queues. Previously shipped infrastructure at a real-time order routing platform." },
  { name: "Inés Vargas",       role: "Head of Design",          bio: "Believes the best floor-plan UI feels like a chef's notebook. Has plated and served on every continent except Antarctica." },
  { name: "Patrik Holm",       role: "Head of Customer Success", bio: "Spent a decade managing bars before joining Mise. Now embeds with new venues during opening week to make sure the rollout sticks." },
];

const TIMELINE = [
  { year: "2023", title: "The mise en place",   description: "Sofia and Marcus meet over an off-menu tasting in Lisbon. They sketch the first floor plan on a wine list." },
  { year: "2024", title: "First kitchen",       description: "Mise opens at The Tangerine in Soho. Floor plan, menu builder, and kitchen display ship to a single venue running Friday service." },
  { year: "2025", title: "1,000 venues",        description: "Multi-station routing, allergen tags, and review aggregation ship. Mise crosses 1,000 active venues across the UK and Iberia." },
  { year: "2026", title: "Multi-site",          description: "Group-level reporting, central menu sync, and per-venue role access launch. Mise is now live in 60+ countries." },
];

export default function AboutPage() {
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
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Hospitality software that{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              thinks like a chef
            </span>
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            Mise was founded by operators who&apos;d spent two decades running service. We build for the
            kitchen at 7pm on Saturday, not the boardroom on Tuesday.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="relative border-y border-white/6 px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
            {STATS.map((s) => (
              <div key={s.label}>
                <p
                  className="font-display font-normal"
                  style={{ fontSize: "clamp(1.6rem, 2.5vw + 0.5rem, 2.25rem)", color: "var(--text-primary)" }}
                >
                  {s.value}
                </p>
                <p className="mt-1 text-xs text-(--text-secondary)">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Our mission
          </p>
          <h2 className="mb-6 font-display text-3xl font-normal tracking-tight md:text-4xl">
            Make every service better than the last.
          </h2>
          <div className="space-y-5 text-base text-(--text-secondary) leading-relaxed">
            <p>
              Restaurants run on coordination. The kitchen brigade has to know what&apos;s on the pass; the
              floor has to know which tables are about to turn; the GM has to know which day-of-week is
              actually paying the rent. For too long that coordination has lived in spreadsheets, paper
              tickets, and three browser tabs.
            </p>
            <p>
              {SITE_CONFIG.name} brings the floor plan, the menu, the kitchen display, the inventory, and
              the staff schedule into one workspace, because the people running service shouldn&apos;t
              need to be system integrators on top of everything else.
            </p>
            <p>
              We measure success by no-shows reduced, covers turned, labour-cost held steady. Not feature
              count. Not active users. The numbers that show up on Monday morning.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              What we believe
            </p>
            <h2 className="mb-4 font-display text-3xl font-normal tracking-tight md:text-4xl">
              The principles that shape every decision
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-white/6 bg-(--bg-surface) p-6 transition-colors hover:border-(--brand-accent)/20"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10 border border-(--brand-accent)/15">
                  <v.icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-base font-semibold text-(--text-primary)">{v.title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Founding story
          </p>
          <h2 className="mb-10 font-display text-3xl font-normal tracking-tight md:text-4xl">
            How we got here
          </h2>
          <div className="space-y-8">
            {TIMELINE.map((t) => (
              <div key={t.year} className="grid grid-cols-[80px_1fr] gap-6 border-l-2 border-(--brand-accent)/30 pl-6 -ml-6">
                <p
                  className="font-display font-normal"
                  style={{ fontSize: "1.5rem", color: "var(--brand-accent-text)" }}
                >
                  {t.year}
                </p>
                <div>
                  <h3 className="mb-1 text-base font-semibold text-(--text-primary)">{t.title}</h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">{t.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              The team
            </p>
            <h2 className="mb-4 font-display text-3xl font-normal tracking-tight md:text-4xl">
              Built by operators, for operators
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <div
                key={m.name}
                className="rounded-2xl border border-white/6 bg-(--bg-surface) p-6"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full text-base font-bold"
                  style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)", color: "var(--brand-accent-text)" }}>
                  {m.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <p className="text-sm font-semibold text-(--text-primary)">{m.name}</p>
                <p className="mb-3 text-xs text-(--brand-accent-text)">{m.role}</p>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-8 text-center">
          <h2 className="mb-3 font-display text-2xl font-normal tracking-tight text-(--text-primary)">
            Run your service with us.
          </h2>
          <p className="mb-6 text-sm text-(--text-secondary) leading-relaxed max-w-xl mx-auto">
            Start a 14-day trial: no credit card. Or talk to the team about a multi-venue rollout.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/register/">
                Start free trial
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link href="/contact/">Talk to sales</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
