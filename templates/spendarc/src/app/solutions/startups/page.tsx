/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { Rocket, CreditCard, Receipt, BarChart3, Clock, Shield } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/startups/" },
  title: "For Startups",
  description: "Spend control built for early-stage teams. Virtual cards, receipt capture, and real-time budgets from day one. No enterprise complexity.",
};

const PAIN_POINTS = [
  { icon: CreditCard, title: "Shared card chaos", body: "Stop passing around the founder's credit card. Issue individual virtual cards with built-in limits for every team member." },
  { icon: Receipt, title: "Shoebox receipts", body: "No more lost receipts. Snap a photo or forward the email. Our OCR handles the rest." },
  { icon: BarChart3, title: "Burn rate blindness", body: "See your monthly burn in real time, not 30 days later when the bank statement arrives." },
  { icon: Clock, title: "Zero setup time", body: "Sign up, connect your bank, issue cards. You're live in under five minutes. No implementation required." },
  { icon: Shield, title: "Investor-ready controls", body: "Approvals, limits and an audit log from day one. When VCs ask about financial controls, you have the answer." },
  { icon: Rocket, title: "Scales with you", body: "Start on our Starter plan at $49/mo. Upgrade to Growth when your team expands. No migration needed." },
];

export default function StartupsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              For Startups
            </span>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Spend control from day one
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              You&apos;re building fast. {SITE_CONFIG.name} gives early-stage teams real-time visibility and
              control, without the overhead of enterprise finance tools.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
              <Link href="/pricing/"><Button variant="outline" size="lg">See pricing</Button></Link>
            </div>
          </div>
        </section>

        {/* Social proof */}
        <section className="border-y border-border bg-card/50 py-10">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <p className="text-sm text-muted-foreground">
              Made for early-stage teams that do not have a finance department yet.
            </p>
          </div>
        </section>

        {/* Pain points */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Built for how startups actually work</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PAIN_POINTS.map((p) => (
                <div key={p.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <p.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/30 py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Your runway deserves better visibility</h2>
            <p className="mt-4 text-muted-foreground">
              Start your 14-day free trial. No credit card required.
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
