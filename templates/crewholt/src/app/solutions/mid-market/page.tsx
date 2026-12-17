import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, GitBranch, Briefcase, Settings } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Crewholt for Mid-Market",
  description:
    "Full HR visibility for companies of 100-1,000 employees. Performance reviews, recruitment, and analytics.",
  alternates: { canonical: "/solutions/mid-market/" },
};

const BENEFITS = [
  {
    icon: BarChart3,
    title: "Performance at scale",
    desc: "Run structured review cycles across departments with calibration views, nine-box grids, and competency tracking.",
  },
  {
    icon: Briefcase,
    title: "Streamlined recruitment",
    desc: "Visual kanban pipeline from applied to hired. Collaborative scoring, interview scheduling, and offer management.",
  },
  {
    icon: GitBranch,
    title: "Org clarity",
    desc: "Interactive org chart that stays up to date. Department filtering, reporting lines, and headcount planning.",
  },
  {
    icon: Settings,
    title: "Custom workflows",
    desc: "Configurable approval chains, onboarding sequences, and notification rules that match your processes.",
  },
];

export default function MidMarketPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-16">
            <Badge variant="rose" className="mb-5">
              Mid-Market
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              HR visibility for growing companies
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              When you outgrow basic HR tools, Crewholt gives you the structure,
              analytics, and automation to manage hundreds of people without
              losing the personal touch.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button variant="default" size="lg" asChild>
                <Link href="/register/">
                  Start free trial
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/contact/">Talk to sales</Link>
              </Button>
            </div>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-mid"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="sr-mid panel p-6"
                  style={{ opacity: 0 }}
                >
                  <Icon
                    className="h-5 w-5 mb-3 text-(--brand-rose)"
                    aria-hidden="true"
                  />
                  <h3 className="font-semibold text-(--text-primary) mb-1.5">
                    {b.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
