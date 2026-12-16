import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Code2, Briefcase, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Solutions",
  description: `${SITE.name} for agencies, engineering teams, and enterprises.`,
  alternates: { canonical: "/solutions/" },
};

const SOLUTIONS = [
  {
    icon: Briefcase,
    title: "For agencies",
    description:
      "Manage client projects, track billable hours, and deliver on time. Multi-workspace support keeps client data separated.",
    href: "/solutions/agencies/",
    stats: "Client projects and billable hours",
  },
  {
    icon: Code2,
    title: "For engineering teams",
    description:
      "GitHub sync, sprint velocity, and keyboard-first navigation. Built by engineers, for engineers.",
    href: "/solutions/engineering/",
    stats: "GitHub and GitLab sync",
  },
  {
    icon: Building2,
    title: "For enterprises",
    description:
      "SSO, SCIM, audit logs, custom retention policies, and a dedicated Slack channel.",
    href: "/solutions/enterprises/",
    stats: "SSO, SCIM and audit logs",
  },
];

export default function SolutionsPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)] text-center"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Solutions
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Built for how your team works
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            Whether you run a 5-person agency or a 500-seat engineering org, {SITE.name} adapts to your workflow.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <Link
                  key={sol.title}
                  href={sol.href}
                  className="group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 hover:border-[var(--brand-accent-solid)]/40 transition-colors"
                >
                  <div className="mb-4 h-10 w-10 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={20} strokeWidth={2} />
                  </div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--brand-accent-text)] transition-colors">
                    {sol.title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                    {sol.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[var(--text-tertiary)]">{sol.stats}</span>
                    <ArrowRight size={14} className="text-[var(--brand-accent-text)] group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
