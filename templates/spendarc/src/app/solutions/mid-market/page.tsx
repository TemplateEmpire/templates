import type { Metadata } from "next";
import { Users, Building2, Workflow, Globe, BarChart3, Plug } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/mid-market/" },
  title: "For Mid-Market",
  description: `Scaling finance teams need multi-department budgets, approval workflows, and ERP integrations. ${SITE_CONFIG.name} grows with you.`,
};

const FEATURES = [
  { icon: Users, title: "Department budgets", body: "Assign budgets per department, team, or project. Managers see their own spend; finance sees the whole picture." },
  { icon: Workflow, title: "Multi-level approvals", body: "Route expenses based on amount thresholds, department, or category. Automatic escalation when approvers are slow." },
  { icon: Globe, title: "Multi-currency", body: "50+ currencies with real-time FX rates. Employees spend in local currency; finance reconciles in your reporting currency." },
  { icon: Plug, title: "ERP integrations", body: "Two-way sync with QuickBooks, Xero, and NetSuite. GL codes, cost centres, and vendor records stay in sync." },
  { icon: Building2, title: "Multi-entity", body: "Manage multiple legal entities under one account. Consolidated reporting with entity-level drill-down." },
  { icon: BarChart3, title: "Executive dashboards", body: "Real-time spend analytics tailored for CFOs. Budget vs actual, department comparisons, and variance analysis." },
];

export default function MidMarketPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              For Mid-Market
            </span>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Scale your finance team, not your headcount
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Growing from 50 to 500 employees? {SITE_CONFIG.name} gives scaling finance teams the approval workflows,
              multi-currency support, and integrations they need, without adding headcount.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
              <Link href="/contact/"><Button variant="outline" size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-card/50 py-12">
          <div className="mx-auto max-w-5xl px-4">
            <div className="grid grid-cols-3 gap-8 text-center">
              {[
                { value: "1,200+", label: "Mid-market customers" },
                { value: "86%", label: "Faster month-end close" },
                { value: "$2.1M", label: "Avg. annual savings" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="num text-3xl font-bold text-foreground">{s.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Built for scaling teams</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/30 py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Ready to scale smarter?</h2>
            <p className="mt-4 text-muted-foreground">
              See how {SITE_CONFIG.name} helps mid-market teams save an average of $2.1M per year on company spend.
            </p>
            <div className="mt-6">
              <Link href="/contact/"><Button size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
