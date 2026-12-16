import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join the ${SITE.name} team: we're hiring engineers, designers, and developer advocates.`,
};

const OPEN_ROLES = [
  {
    title: "Senior Frontend Engineer",
    team: "Product",
    location: "Remote (US/EU)",
    type: "Full-time",
    description: "Build the views, interactions, and animation layer that make Orbit feel fast.",
  },
  {
    title: "Backend Engineer: Realtime",
    team: "Infrastructure",
    location: "Remote (Global)",
    type: "Full-time",
    description: "WebSocket infrastructure, presence channels, and collaborative editing primitives.",
  },
  {
    title: "Product Designer",
    team: "Design",
    location: "Remote (US/EU)",
    type: "Full-time",
    description: "Own the design system, interaction patterns, and user research for the core product.",
  },
  {
    title: "Developer Advocate",
    team: "Growth",
    location: "Remote (Global)",
    type: "Full-time",
    description: "Create content, run workshops, and build community around Orbit's developer experience.",
  },
  {
    title: "Solutions Engineer",
    team: "Sales",
    location: "Remote (US)",
    type: "Full-time",
    description: "Help enterprise prospects evaluate Orbit: technical demos, migration planning, SSO setup.",
  },
];

const PERKS = [
  "Remote-first, async by default",
  "Competitive equity (early-stage)",
  "Unlimited PTO (minimum 4 weeks enforced)",
  "Home office stipend ($2,500/year)",
  "Learning budget ($1,000/year)",
  "Team offsites twice a year",
];

export default function CareersPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Careers
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Help us build the future of project management
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            We&apos;re a distributed team of engineers, designers, and product thinkers.
            We ship fast, communicate async, and obsess over craft.
          </p>
        </div>
      </section>

      {/* Perks */}
      <section className="bg-[var(--bg-base)] py-12 border-b border-[var(--border-subtle)]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 text-center">What we offer</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PERKS.map((perk) => (
              <div key={perk} className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                {perk}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">Open roles</h2>
          <div className="space-y-3">
            {OPEN_ROLES.map((role) => (
              <Link
                key={role.title}
                href="/contact/"
                className="group flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-accent-solid)]/40 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--brand-accent-text)] transition-colors">
                    {role.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mb-2">{role.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1"><MapPin size={10} /> {role.location}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {role.type}</span>
                    <span>{role.team}</span>
                  </div>
                </div>
                <ArrowRight size={14} className="text-[var(--brand-accent-text)] shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
