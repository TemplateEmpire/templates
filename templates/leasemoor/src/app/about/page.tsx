import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, TrendingUp, Users } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NumberTicker } from "@/components/ui/number-ticker";
import { AGENTS } from "@/lib/mock-data";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Leasemoor was built by real estate professionals who were frustrated by overly complex, legacy software. Meet the team.",
};

const STATS = [
  { label: "Lead stages", value: 6, prefix: "", suffix: "", decimals: 0, icon: Building2 },
  { label: "Free trial days", value: 14, prefix: "", suffix: "", decimals: 0, icon: TrendingUp },
  { label: "Workspace for every lease", value: 1, prefix: "", suffix: "", decimals: 0, icon: Users },
];

const VALUES = [
  {
    title: "Built for agents, not accountants",
    body: "Every feature in Leasemoor was designed around the actual daily workflow of an active agent, not a CFO's dashboard.",
  },
  {
    title: "Fast is a feature",
    body: "We obsess over speed. Your time is better spent closing deals than waiting for pages to load.",
  },
  {
    title: "Transparent pricing",
    body: "No surprise fees, no locked-in annual contracts you can&apos;t escape. Pay for what you use. Upgrade or cancel anytime.",
  },
  {
    title: "Your data is yours",
    body: "We will never sell your listing data or contact lists. Export everything in one click, at any time.",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <div>
        {/* Hero */}
        <section
          className="pt-20 pb-20 px-4 border-b text-center"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Our story
            </p>
            <h1
              className="font-display text-(length:--step-5) font-bold tracking-tight mb-6"
              style={{ color: "var(--text-primary)" }}
            >
              Real estate software that doesn&apos;t get in your way
            </h1>
            <p className="text-(length:--step-0) leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              We spent years working in real estate before building Leasemoor. We were frustrated by
              legacy platforms that were slow, confusing, and built for someone else&apos;s workflow.
              So we started over.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section
          className="py-14 px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
          aria-labelledby="stats-heading"
        >
          <h2 id="stats-heading" className="sr-only">Platform statistics</h2>
          <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {STATS.map(({ label, value, prefix, suffix, decimals, icon: Icon }) => (
              <div key={label}>
                <Icon
                  size={24}
                  className="mx-auto mb-3"
                  style={{ color: "var(--brand-accent)" }}
                  aria-hidden="true"
                />
                <p
                  className="font-display text-4xl font-bold mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  <NumberTicker
                    value={value}
                    prefix={prefix}
                    suffix={suffix}
                    decimals={decimals}
                  />
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Values */}
        <section
          className="py-20 px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
          aria-labelledby="values-heading"
        >
          <div className="mx-auto max-w-3xl">
            <h2
              id="values-heading"
              className="font-display text-2xl font-bold mb-10 text-center"
              style={{ color: "var(--text-primary)" }}
            >
              What we believe
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {VALUES.map((v) => (
                <div key={v.title}>
                  <h3
                    className="font-semibold mb-2 text-sm"
                    style={{ color: "var(--brand-accent-text)" }}
                  >
                    {v.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                    dangerouslySetInnerHTML={{ __html: v.body }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section
          className="py-20 px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
          aria-labelledby="team-heading"
        >
          <div className="mx-auto max-w-3xl">
            <h2
              id="team-heading"
              className="font-display text-2xl font-bold mb-2 text-center"
              style={{ color: "var(--text-primary)" }}
            >
              Meet the team
            </h2>
            <p className="text-center text-sm mb-10" style={{ color: "var(--text-secondary)" }}>
              Former agents, engineers, and product designers, all building the platform we wished
              we&apos;d had.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="flex flex-col items-center text-center rounded-2xl p-6 border"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <Avatar size="xl" className="mb-4">
                    <AvatarFallback style={{ background: agent.avatarColor, color: "var(--on-accent)" }}>
                      {agent.initials}
                    </AvatarFallback>
                  </Avatar>
                  <p className="font-semibold text-sm mb-0.5" style={{ color: "var(--text-primary)" }}>
                    {agent.name}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {agent.role}
                  </p>
                  <div
                    className="mt-3 w-8 h-0.5 rounded-full"
                    style={{ background: "var(--brand-accent)", opacity: 0.6 }}
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-xs" style={{ color: "var(--text-tertiary)" }}>
                    {agent.activeListings} active listings &middot; {agent.closedDeals} closed this year
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section
          id="contact"
          className="py-20 px-4 text-center"
          aria-labelledby="contact-heading"
        >
          <div className="mx-auto max-w-lg">
            <h2
              id="contact-heading"
              className="font-display text-2xl font-bold mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Want to talk before you sign up?
            </h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
              We&apos;re a small team and we actually respond. Email us at{" "}
              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                style={{ color: "var(--brand-accent-text)" }}
                className="underline underline-offset-4"
              >
                {SITE_CONFIG.contact.email}
              </a>{" "}
              or book a 20-minute product tour.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register/">
                <Button size="lg">
                  Start free trial
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/pricing/">
                <Button size="lg" variant="outline">
                  View pricing
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
