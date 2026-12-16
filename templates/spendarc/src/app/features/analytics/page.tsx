import type { Metadata } from "next";
import { BarChart3, PieChart, TrendingUp, Target, Download, BellRing } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/features/analytics/" },
  title: "Analytics",
  description: "Real-time spend dashboards, budget vs actual tracking, cash flow forecasting, and custom reports for your CFO.",
};

const FEATURES = [
  { icon: PieChart, title: "Spend dashboards", body: "Spend by category, department, vendor, and project, all in real time. Drill down from company-wide to individual transactions." },
  { icon: Target, title: "Budget vs actual", body: "Set budgets at any level (company, department, project) and track actuals against plan. Colour-coded thresholds: green < 70%, amber 70-90%, red > 90%." },
  { icon: TrendingUp, title: "Cash flow forecasting", body: "Forward-looking projections based on recurring spend, upcoming invoices, and seasonal patterns. Confidence bands included." },
  { icon: BarChart3, title: "Vendor intelligence", body: "Rank top vendors by spend, detect price increases, identify duplicate subscriptions, and surface negotiation opportunities." },
  { icon: Download, title: "Custom reports", body: "Build reports with drag-and-drop fields. Export as CSV, PDF, or schedule automated delivery to your inbox every Monday." },
  { icon: BellRing, title: "Anomaly alerts", body: "Get notified when spend spikes outside normal patterns. AI-powered alerts catch unusual transactions before they become problems." },
];

export default function AnalyticsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Total spend visibility
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Real-time dashboards, budget tracking, and cash flow forecasting, everything your
              CFO needs to make confident financial decisions.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
              <Link href="/contact/"><Button variant="outline" size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>

        {/* Key metrics preview */}
        <section className="border-y border-border bg-card/50 py-12">
          <div className="mx-auto max-w-5xl px-4">
            <div className="grid grid-cols-3 gap-8 text-center">
              {[
                { value: "5%", label: "Average spend reduction" },
                { value: "2hrs", label: "Time saved per week on reporting" },
                { value: "Real-time", label: "Data freshness" },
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
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Analytics capabilities</h2>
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
            <h2 className="text-2xl font-bold text-foreground">See where every dollar goes</h2>
            <p className="mt-4 text-muted-foreground">
              Start your 14-day free trial and get dashboards your CFO will actually use.
            </p>
            <div className="mt-6">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
