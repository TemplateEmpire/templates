import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Rocket, Building2, Building } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { PageEntrance } from "@/components/ui/page-entrance";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Crewholt for startups, mid-market companies, and enterprises. HR software built for your stage.",
  alternates: { canonical: "/solutions/" },
};

const SOLUTIONS = [
  {
    icon: Rocket,
    title: "Startups",
    desc: "Get off spreadsheets in 10 minutes. Built for teams of 10-100 with simple per-employee pricing.",
    href: "/solutions/startups/",
    color: "var(--brand-coral)",
  },
  {
    icon: Building2,
    title: "Mid-Market",
    desc: "Full HR visibility for 100-1,000 employees. Performance reviews, recruitment, and analytics.",
    href: "/solutions/mid-market/",
    color: "var(--brand-rose)",
  },
  {
    icon: Building,
    title: "Enterprise",
    desc: "SSO, audit logs, HRIS migration, dedicated CSM, and an uptime SLA for 1,000+ employees.",
    href: "/solutions/enterprise/",
    color: "var(--status-active)",
  },
];

export default function SolutionsPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-14">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Built for your stage
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              Whether you&apos;re a 10-person startup or a 5,000-person
              enterprise, Crewholt adapts to the way you work.
            </p>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-sol"
            className="grid grid-cols-1 gap-5 sm:grid-cols-3"
          >
            {SOLUTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.title}
                  href={s.href}
                  className="sr-sol panel p-6 hover:border-(--border-hover) hover:shadow-sm transition-all group"
                  style={{ opacity: 0 }}
                >
                  <Icon
                    className="h-6 w-6 mb-4"
                    style={{ color: s.color }}
                    aria-hidden="true"
                  />
                  <h2 className="font-semibold text-(--text-primary) text-base mb-2 group-hover:text-(--brand-rose) transition-colors">
                    {s.title}
                  </h2>
                  <p className="text-sm text-(--text-secondary) leading-relaxed mb-4">
                    {s.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-(--brand-rose)">
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
