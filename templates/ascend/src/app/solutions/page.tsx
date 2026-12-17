import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, Building2, Briefcase, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/" },
  title: "Solutions",
  description:
    "Ascend for K-12 schools, universities, and corporate training teams.",
};

const solutions = [
  {
    icon: GraduationCap,
    title: "K-12 Education",
    description:
      "Empower teachers with curriculum mapping, student progress tracking, and standards-aligned assessments. Keep parents in the loop with shared dashboards.",
    href: "/solutions/k-12/",
    stats: ["Curriculum mapping", "Progress tracking", "Parent dashboards"],
    color: "var(--brand-accent-text)",
  },
  {
    icon: Building2,
    title: "Universities & Higher Ed",
    description:
      "Support accreditation requirements with skills-based transcripts, micro-credentials, and competency frameworks aligned to industry standards.",
    href: "/solutions/universities/",
    stats: ["Micro-credentials", "Skills transcripts", "Accreditation reporting"],
    color: "var(--brand-blue)",
  },
  {
    icon: Briefcase,
    title: "Corporate Training",
    description:
      "Close skill gaps, drive compliance, and measure ROI on learning investment. Integrate with your HRIS and SSO for seamless employee onboarding.",
    href: "/solutions/corporate/",
    stats: ["Skill gap analysis", "Compliance training", "HRIS and SSO"],
    color: "var(--brand-xp)",
  },
];

export default function SolutionsPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">Solutions</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Purpose-built for how you teach and learn
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            Whether you&apos;re running a school district, a university programme, or
            corporate L&D, Ascend adapts to your workflow.
          </p>
        </div>
      </section>

      {/* Solution cards */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {solutions.map((sol) => {
              const Icon = sol.icon;
              return (
                <Link key={sol.title} href={sol.href} className="group panel p-6 hover:shadow-md transition-shadow">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl mb-5"
                    style={{ background: `color-mix(in oklch, ${sol.color} 12%, transparent)` }}
                  >
                    <Icon className="h-6 w-6" style={{ color: sol.color }} aria-hidden />
                  </div>
                  <h2 className="text-lg font-bold text-(--text-primary) group-hover:text-(--brand-accent-text) transition-colors mb-2">
                    {sol.title}
                  </h2>
                  <p className="text-sm text-(--text-secondary) leading-relaxed mb-5">
                    {sol.description}
                  </p>
                  <ul className="space-y-1.5 mb-5">
                    {sol.stats.map((stat) => (
                      <li key={stat} className="text-xs text-(--text-tertiary) font-medium">{stat}</li>
                    ))}
                  </ul>
                  <span className="text-sm font-medium text-(--brand-accent-text) flex items-center gap-1 group-hover:gap-2 transition-all">
                    Learn more <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cv-auto bg-(--bg-elevated)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-bold text-(--text-primary) mb-4">
            Not sure which solution fits?
          </h2>
          <p className="text-lg text-(--text-secondary) mb-8">
            Talk to our team. We&apos;ll help you find the right plan for your organisation.
          </p>
          <Button asChild size="lg">
            <Link href="/register/">Book a demo <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
