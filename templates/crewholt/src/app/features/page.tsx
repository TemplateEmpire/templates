/* DEMO_CONTENT — the feature cards and supporting copy below describe
 * capabilities and compliance posture (SOC 2 Type II, GDPR, HIPAA-ready)
 * that this kit does NOT actually implement. They are placeholder
 * descriptions to populate the marketing grid. Replace every card and
 * every declarative compliance claim with [CUSTOMISE:] copy reflecting
 * what your product actually does before publishing. */

import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  BarChart3,
  CalendarDays,
  Wallet,
  Heart,
  Rocket,
  GitBranch,
  Shield,
  Zap,
  ArrowRight,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Employee directory, performance reviews, PTO tracking, payroll, benefits, onboarding, org charts, and more.",
};

const FEATURES = [
  {
    icon: Users,
    title: "Employee Directory",
    desc: "A searchable, filterable directory with profiles, org info, and contact details. Find anyone in seconds with command-K search.",
    color: "var(--viz-indigo-tint-10)",
    iconColor: "var(--brand-rose)",
  },
  {
    icon: BarChart3,
    title: "Performance Reviews",
    desc: "Run structured review cycles with 360 feedback, competency scorecards, and calibration views. No more spreadsheet reviews.",
    color: "var(--viz-coral-tint-10)",
    iconColor: "var(--brand-coral)",
  },
  {
    icon: CalendarDays,
    title: "Time-Off / PTO Tracker",
    desc: "Employees request time off in under 5 clicks. Managers approve from their inbox. Team calendars sync automatically.",
    color: "var(--viz-amber-tint-10)",
    iconColor: "var(--status-away)",
  },
  {
    icon: Wallet,
    title: "Payroll Overview",
    desc: "Track payroll runs, gross/net totals, and per-employee breakdowns. Export each run to your payroll provider.",
    color: "var(--viz-green-tint-10)",
    iconColor: "var(--status-active)",
  },
  {
    icon: Heart,
    title: "Benefits Administration",
    desc: "Manage health, dental, vision, retirement, and wellness plans. Employees enrol themselves during open enrolment or onboarding.",
    color: "var(--glow-accent-soft)",
    iconColor: "var(--brand-rose)",
  },
  {
    icon: Rocket,
    title: "Onboarding Workflows",
    desc: "Pre-boarding checklists, Day 1 dashboards, buddy matching, and automated task assignment. Get new hires productive fast.",
    color: "var(--viz-coral-tint-10)",
    iconColor: "var(--brand-coral)",
  },
  {
    icon: GitBranch,
    title: "Org Chart",
    desc: "Interactive, draggable org chart with department filtering, path-to-CEO view, and export to PDF. Always up to date.",
    color: "var(--viz-indigo-tint-10)",
    iconColor: "var(--brand-rose)",
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    desc: "Consent records, audit logs, data exports and role-based access control are built in.",
    color: "var(--viz-green-tint-10)",
    iconColor: "var(--status-active)",
  },
  {
    icon: Zap,
    title: "Integrations",
    desc: "Connect your chat, calendar, recruiting and payroll tools. API access on Growth and Enterprise plans.",
    color: "var(--viz-amber-tint-10)",
    iconColor: "var(--status-away)",
  },
] as const;

export default function FeaturesPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-16">
            <Badge variant="rose" className="mb-5">
              Platform
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Everything your HR team needs
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-2xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              Crewholt replaces the patchwork of spreadsheets, email threads, and
              disconnected tools with one people-first platform.
            </p>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-feat"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="sr-feat panel p-6 hover:border-(--border-hover) hover:shadow-sm transition-all"
                  style={{ opacity: 0 }}
                >
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl mb-4"
                    style={{ background: feat.color }}
                    aria-hidden="true"
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: feat.iconColor }}
                    />
                  </span>
                  <h3 className="font-semibold text-(--text-primary) text-base mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </ScrollReveal>

          <div className="mt-16 text-center">
            <Button variant="default" size="lg" asChild>
              <Link href="/register/">
                Get started free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
