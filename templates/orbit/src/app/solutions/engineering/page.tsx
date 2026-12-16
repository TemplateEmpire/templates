import type { Metadata } from "next";
import Link from "next/link";
import { GitBranch, Keyboard, BarChart2, Zap, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Orbit for Engineering Teams",
  description: `${SITE.name} for engineering: GitHub sync, sprint velocity, and keyboard-first navigation.`,
  alternates: { canonical: "/solutions/engineering/" },
};

const BENEFITS = [
  {
    icon: GitBranch,
    title: "Deep VCS integration",
    description: "PRs auto-link to issues. Merge a branch and the task moves to Done. CI status surfaces on the board.",
  },
  {
    icon: Keyboard,
    title: "Keyboard-first",
    description: "C to create, T for status, A for assign, Cmd+K for everything else. Sub-100ms response times.",
  },
  {
    icon: BarChart2,
    title: "Velocity analytics",
    description: "Burndown, throughput, cycle time scatter, and cumulative flow, updated in real time.",
  },
  {
    icon: Zap,
    title: "Cycles & sprints",
    description: "Auto-roll unfinished work. Configurable cadences (1-4 weeks). Velocity trending across cycles.",
  },
];

export default function EngineeringPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Solutions / Engineering Teams
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Built for engineers who ship
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto mb-8">
            GitHub sync, sprint velocity, keyboard-first navigation, and sub-100ms interactions.
            {SITE.name} is the PM tool your team won&apos;t hate.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/register/">
                Start free <ArrowRight size={15} />
              </Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/app/">Live demo</Link>
            </Button>
          </div>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                  <div className="mb-4 h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{b.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--bg-deep)] py-14 border-y border-[var(--border-subtle)]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            {[
              { value: "1 click", label: "To import your issues" },
              { value: "Two-way", label: "GitHub sync" },
              { value: "Keyboard", label: "First navigation" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-[var(--text-primary)]">{stat.value}</p>
                <p className="text-xs text-[var(--text-tertiary)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
