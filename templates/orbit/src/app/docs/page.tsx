import type { Metadata } from "next";
import Link from "next/link";
import { Book, Rocket, Puzzle, BarChart2, Shield, Terminal, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Docs",
  description: `${SITE.name} documentation: guides, API reference, and best practices for project management.`,
};

const DOCS_CARDS = [
  {
    icon: Rocket,
    title: "Getting Started",
    description: "Create your workspace, invite your team, and set up your first project in under 5 minutes.",
    articles: ["Quick start guide", "Workspace setup", "Importing from Jira"],
  },
  {
    icon: Book,
    title: "Sprint Planning",
    description: "Configure sprint cadences, groom your backlog, and run effective planning ceremonies.",
    articles: ["Sprint configuration", "Backlog grooming", "Velocity forecasting"],
  },
  {
    icon: Puzzle,
    title: "Integrations",
    description: "Connect repositories, chat, design files, and 40+ tools. Webhooks and OAuth setup guides.",
    articles: ["GitHub sync setup", "Slack notifications", "Custom webhooks"],
  },
  {
    icon: BarChart2,
    title: "Analytics & Reporting",
    description: "Understand your team velocity, cycle time, and throughput with built-in analytics.",
    articles: ["Velocity chart guide", "Cycle time analysis", "Custom dashboards"],
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description: "SSO configuration, audit logs, data retention policies, and security details.",
    articles: ["SSO setup (SAML/OIDC)", "Audit log reference", "Data retention"],
  },
  {
    icon: Terminal,
    title: "API Reference",
    description: "RESTful API with OpenAPI 3.1 spec. GraphQL subscriptions for real-time events.",
    articles: ["Authentication", "Issues endpoint", "Webhooks reference"],
  },
];

export default function DocsPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-4">
            Documentation
          </p>
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">
            {SITE.name} Docs
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg">
            Guides, API reference, and best practices to get the most out of your project management workflow.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DOCS_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 hover:border-[var(--brand-accent-solid)]/40 transition-colors"
                >
                  <div className="mb-4 h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--brand-accent-text)] transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                    {card.description}
                  </p>
                  <ul className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                    {card.articles.map((article) => (
                      <li key={article}>
                        <Link
                          href="/#"
                          className="flex items-center justify-between text-xs text-[var(--text-secondary)] hover:text-[var(--brand-accent-text)] transition-colors"
                        >
                          {article}
                          <ArrowRight size={10} className="shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
