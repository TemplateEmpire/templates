import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Zap, Clock, DollarSign, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Crewholt for Startups",
  description:
    "Get off spreadsheets and into a proper HR platform. Built for teams of 10-100.",
  alternates: { canonical: "/solutions/startups/" },
};

const BENEFITS = [
  {
    icon: Clock,
    title: "Set up in 10 minutes",
    desc: "Import your team from a CSV file. No implementation project required.",
  },
  {
    icon: DollarSign,
    title: "$6/employee/month",
    desc: "Start with our Starter plan. No base fees, no hidden costs. Upgrade when you need to.",
  },
  {
    icon: Users,
    title: "Built for lean teams",
    desc: "One person can run HR for 50 people with Crewholt. Automated workflows replace manual processes.",
  },
  {
    icon: Zap,
    title: "Grow without friction",
    desc: "As you scale from 10 to 100, Crewholt scales with you. Add performance reviews and recruitment when ready.",
  },
];

export default function StartupsPage() {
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
            <Badge variant="default" className="mb-5">
              Startups
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              HR that grows with your startup
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              Stop managing your team in spreadsheets. Crewholt gives you a proper
              people platform from day one, without the enterprise complexity.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button variant="default" size="lg" asChild>
                <Link href="/register/">
                  Start free trial
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/pricing/">View pricing</Link>
              </Button>
            </div>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-ben"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="sr-ben panel p-6"
                  style={{ opacity: 0 }}
                >
                  <Icon
                    className="h-5 w-5 mb-3 text-(--brand-coral)"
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
