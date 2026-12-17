import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What's new in Crewholt. Feature updates, improvements, and fixes.",
};

const ENTRIES = [
  {
    date: "April 8, 2026",
    version: "2.14",
    type: "feature" as const,
    title: "Onboarding task templates",
    desc: "Create reusable onboarding checklists by department or role. Assign tasks automatically when a new hire is added.",
  },
  {
    date: "April 1, 2026",
    version: "2.13",
    type: "improvement" as const,
    title: "Faster directory search",
    desc: "Command-K search now returns results in under 100ms. Added filters for department, location, and status.",
  },
  {
    date: "March 22, 2026",
    version: "2.12",
    type: "feature" as const,
    title: "Benefits enrolment wizard",
    desc: "New step-by-step benefits enrolment flow for new hires. One question per screen, mobile-optimised.",
  },
  {
    date: "March 15, 2026",
    version: "2.11",
    type: "fix" as const,
    title: "Leave calendar timezone fix",
    desc: "Fixed an issue where leave requests crossing timezones could show incorrect dates on the team calendar.",
  },
  {
    date: "March 5, 2026",
    version: "2.10",
    type: "feature" as const,
    title: "Payroll overview dashboard",
    desc: "New payroll dashboard with run history, gross/net breakdowns, and upcoming pay date reminders.",
  },
  {
    date: "February 20, 2026",
    version: "2.9",
    type: "improvement" as const,
    title: "Performance review calibration view",
    desc: "Managers can now compare ratings across their team in a nine-box grid view during calibration sessions.",
  },
  {
    date: "February 10, 2026",
    version: "2.8",
    type: "feature" as const,
    title: "Approvals in team chat",
    desc: "Leave requests and expense approvals now arrive in your team chat. Approve or reject without leaving the conversation.",
  },
];

const TYPE_BADGE: Record<string, "active" | "indigo" | "coral"> = {
  feature: "active",
  improvement: "indigo",
  fix: "coral",
};

export default function ChangelogPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <PageEntrance className="mb-14">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-4)" }}
            >
              Changelog
            </h1>
            <p
              className="mt-3 text-(--text-secondary)"
              style={{ fontSize: "var(--step-0)" }}
            >
              New features, improvements, and fixes shipped by the Crewholt team.
            </p>
          </PageEntrance>

          <ScrollReveal staggerClass="sr-cl" className="space-y-6">
            {ENTRIES.map((entry) => (
              <article
                key={entry.version}
                className="sr-cl panel p-6"
                style={{ opacity: 0 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={TYPE_BADGE[entry.type]} className="capitalize">
                    {entry.type}
                  </Badge>
                  <span className="text-xs text-(--text-tertiary)">
                    v{entry.version} &middot; {entry.date}
                  </span>
                </div>
                <h2 className="font-semibold text-(--text-primary) text-sm mb-1">
                  {entry.title}
                </h2>
                <p className="text-sm text-(--text-secondary) leading-relaxed">
                  {entry.desc}
                </p>
              </article>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
