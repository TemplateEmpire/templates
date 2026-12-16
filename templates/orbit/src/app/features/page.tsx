import type { Metadata } from "next";
import Link from "next/link";
import {
  Kanban,
  GanttChartSquare,
  GitBranch,
  BarChart2,
  Bell,
  Users,
  Timer,
  Layers,
  Search,
  Keyboard,
  ArrowRight,
  Shield,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Features",
  description: `Everything your engineering team needs to ship: Kanban, Gantt, sprints, and analytics in ${SITE.name}.`,
};

const ALL_FEATURES = [
  {
    icon: Kanban,
    title: "Kanban boards",
    description:
      "Drag tasks across custom columns. Story points, assignees, labels, and WIP limits, all built in.",
    category: "Views",
  },
  {
    icon: GanttChartSquare,
    title: "Timeline / Gantt",
    description:
      "Map dependencies, milestones, and deadlines on a horizontal canvas. Drag to reschedule instantly.",
    category: "Views",
  },
  {
    icon: Layers,
    title: "Backlog management",
    description:
      "Triage, prioritise, and groom your backlog with bulk actions. Drag issues into sprints when ready.",
    category: "Views",
  },
  {
    icon: Timer,
    title: "Time tracking",
    description:
      "Start/stop timers on any issue. Automatic daily logs, exportable timesheets, and billable hour reports.",
    category: "Productivity",
  },
  {
    icon: Users,
    title: "Resource allocation",
    description:
      "See who has bandwidth and who is overloaded. Balance assignments before your team starts dropping balls.",
    category: "Team",
  },
  {
    icon: BarChart2,
    title: "Reporting & analytics",
    description:
      "Burndown, velocity, cycle time, and cumulative flow, updated in real time, exportable to CSV.",
    category: "Analytics",
  },
  {
    icon: GitBranch,
    title: "GitHub & GitLab sync",
    description:
      "Link PRs to issues automatically. Merge a branch and the task moves itself. Zero manual updates.",
    category: "Integrations",
  },
  {
    icon: Bell,
    title: "Smart notifications",
    description:
      "Get alerted when it matters. Mentions, blockers, and deadline changes. Nothing else.",
    category: "Productivity",
  },
  {
    icon: Search,
    title: "Command palette",
    description:
      "Cmd+K to search, create, navigate, and change status. Everything is two keystrokes away.",
    category: "Productivity",
  },
  {
    icon: Keyboard,
    title: "Keyboard-first",
    description:
      "C to create, T to change status, A to assign. Power users never touch the mouse.",
    category: "Productivity",
  },
  {
    icon: Shield,
    title: "Enterprise security",
    description:
      "SSO, SCIM provisioning, audit logs, and custom data retention.",
    category: "Enterprise",
  },
  {
    icon: Layers,
    title: "Custom workflows",
    description:
      "Define your own statuses, automations, and approval gates. Mirror your team process exactly.",
    category: "Enterprise",
  },
];

const CATEGORIES = [...new Set(ALL_FEATURES.map((f) => f.category))];

export default function FeaturesPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section
        className="bg-[var(--bg-deep)] text-center"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Features
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Everything your team needs to ship
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            Task boards, timelines, time tracking, resource allocation, and reporting, connected in one tool that feels fast.
          </p>
        </div>
      </section>

      {/* Feature grid by category */}
      {CATEGORIES.map((cat) => (
        <section
          key={cat}
          className="bg-[var(--bg-base)] border-b border-[var(--border-subtle)]"
          style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)] mb-6">
              {cat}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {ALL_FEATURES.filter((f) => f.category === cat).map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 hover:border-[var(--brand-accent-solid)]/40 transition-colors"
                  >
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)]">
                      <Icon size={18} strokeWidth={2} />
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section
        className="bg-[var(--bg-deep)] text-center"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
            Ready to ship faster?
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Free for teams up to 5. No credit card required.
          </p>
          <Button size="lg" asChild>
            <Link href="/register/">
              Start free <ArrowRight size={15} />
            </Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
