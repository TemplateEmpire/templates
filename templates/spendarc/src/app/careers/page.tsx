import type { Metadata } from "next";
import { Briefcase, Heart, Shield, Zap, Globe, GraduationCap } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join ${SITE_CONFIG.name} and help build the future of B2B spend management. Open roles in engineering, product, compliance, and sales.`,
};

const VALUES = [
  { icon: Shield, title: "Trust by default", body: "We handle billions in transactions. Security and reliability aren't features. They're our foundation." },
  { icon: Zap, title: "Ship with urgency", body: "We move fast without cutting corners. Every sprint ships something customers can feel." },
  { icon: Heart, title: "Customer obsession", body: "We talk to finance teams every week. Their pain is our roadmap." },
  { icon: Globe, title: "Remote-first", body: "Work from anywhere. We're distributed across 12 time zones and async by default." },
];

const BENEFITS = [
  "Competitive salary + equity",
  "Unlimited PTO (with a 3-week minimum)",
  "100% covered health, dental, and vision",
  "$2,500/year learning & conference budget",
  "Home office stipend ($1,000 setup + $150/month)",
  "12 weeks paid parental leave",
  "401(k) with 4% match",
  "Annual team offsite",
];

const OPENINGS = [
  {
    title: "Senior Backend Engineer",
    team: "Engineering",
    location: "Remote (US/EU)",
    type: "Full-time",
    description: "Build the core transaction processing pipeline. Golang, PostgreSQL, event-driven architecture. High-throughput, low-latency systems handling millions of transactions daily.",
  },
  {
    title: "Senior Frontend Engineer",
    team: "Engineering",
    location: "Remote (US/EU)",
    type: "Full-time",
    description: "Own the dashboard experience: real-time data visualisation, card management UI, and approval workflows. React, TypeScript, Motion.",
  },
  {
    title: "Product Manager: Cards & Payments",
    team: "Product",
    location: "Remote (US)",
    type: "Full-time",
    description: "Define the roadmap for virtual card issuance, merchant controls, and spend limits. Work directly with our card issuing partners.",
  },
  {
    title: "Compliance Analyst",
    team: "Risk & Compliance",
    location: "Remote (US)",
    type: "Full-time",
    description: "Maintain our security and compliance programme. Conduct risk assessments and vendor due diligence.",
  },
  {
    title: "Solutions Engineer",
    team: "Sales",
    location: "Remote (US/EU)",
    type: "Full-time",
    description: "Technical pre-sales for mid-market and enterprise prospects. Build custom demos, answer RFPs, and guide integrations with accounting and ERP systems.",
  },
  {
    title: "Head of Sales",
    team: "Revenue",
    location: "San Francisco / Remote",
    type: "Full-time",
    description: "Build and lead the go-to-market motion. Own pipeline from SDR to close. Target: CFOs and finance directors at 50–2,000 employee companies.",
  },
];

export default function CareersPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Build the future of finance
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              We&apos;re a team of fintech veterans, engineers, and operators on a mission to give
              every finance team real-time visibility and control over company spend.
            </p>
            <div className="mt-8">
              <Link href="#openings">
                <Button size="lg">View open roles</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="border-y border-border bg-card/50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Our values</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v) => (
                <div key={v.title} className="rounded-xl border border-border bg-card p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <v.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Benefits &amp; perks</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <div key={b} className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                  <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm text-foreground">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open roles */}
        <section id="openings" className="scroll-mt-20 border-t border-border bg-secondary/30 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Open positions</h2>
            <div className="space-y-4">
              {OPENINGS.map((role) => (
                <div key={role.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground">{role.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="rounded-full border border-border px-2.5 py-0.5">{role.team}</span>
                        <span className="rounded-full border border-border px-2.5 py-0.5">{role.location}</span>
                        <span className="rounded-full border border-border px-2.5 py-0.5">{role.type}</span>
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">{role.description}</p>
                    </div>
                    <Link href="/contact/">
                      <Button variant="outline" size="sm" className="shrink-0">
                        <Briefcase className="mr-1.5 h-3.5 w-3.5" />
                        Apply
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Don&apos;t see your role?</h2>
            <p className="mt-4 text-muted-foreground">
              We&apos;re always looking for exceptional people. Send us your CV at{" "}
              <a href={`mailto:${SITE_CONFIG.email.careers}`} className="text-primary underline">{SITE_CONFIG.email.careers}</a>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
