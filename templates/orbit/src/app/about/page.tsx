import type { Metadata } from "next";
import { Zap, Eye, Shield, Heart } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Avatar } from "@/components/ui/avatar";
import { COMPANY_STATS, COMPANY_VALUES, TEAM_MEMBERS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `The story behind ${SITE.name}: built by engineers who were tired of slow project management tools.`,
};

const VALUE_ICONS: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
  Zap,
  Eye,
  Shield,
  Heart,
};

export default function AboutPage() {
  return (
    <SiteShell>
      {/* Mission hero */}
      <section className="bg-[var(--bg-deep)] pt-20 pb-16 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Our story
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-tight mb-6">
            Built by engineers who got fed up waiting for their tools to load.
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
            {SITE.name} started in 2023 when four friends on a remote team realised every PM tool either moved at
            glacial speed or forced them into a rigid structure that didn&apos;t match how modern software teams
            actually work. We set out to build a tool that felt more like a well-designed IDE than a spreadsheet.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[var(--bg-base)] py-14 border-y border-[var(--border-subtle)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {COMPANY_STATS.map((stat) => (
              <div key={stat.label} className="p-4">
                <dd className="text-3xl font-bold text-[var(--text-primary)] tracking-tight mb-1">
                  {stat.value}
                </dd>
                <dt className="text-xs text-[var(--text-secondary)]">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[var(--bg-deep)] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-10 text-center">What we believe</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {COMPANY_VALUES.map((value) => {
              const Icon = VALUE_ICONS[value.icon];
              return (
                <div
                  key={value.title}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="mb-4 h-8 w-8 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center">
                    {Icon && <Icon className="h-4 w-4 text-[var(--brand-accent-text)]" strokeWidth={2} />}
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{value.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-[var(--bg-base)] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2 text-center">The team</h2>
          <p className="text-sm text-[var(--text-secondary)] text-center mb-10 max-w-lg mx-auto">
            A distributed team of engineers, designers, and product thinkers across five time zones.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 flex flex-col items-center text-center"
              >
                <Avatar
                  initials={member.avatar}
                  size="lg"
                  className="mb-4"
                />
                <p className="text-sm font-semibold text-[var(--text-primary)] mb-0.5">{member.name}</p>
                <p className="text-[11px] text-[var(--brand-accent-text)] font-medium mb-2">{member.role}</p>
                <p className="text-[11px] text-[var(--text-tertiary)] leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[var(--bg-deep)] py-16 text-center">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Join us in building the future of work</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            We&apos;re hiring engineers, designers, and developer advocates. Remote-first, async by default.
          </p>
          <a
            href={`mailto:${SITE.contact.careers}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-accent-solid)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-accent-hover)] transition-colors"
          >
            View open roles
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
