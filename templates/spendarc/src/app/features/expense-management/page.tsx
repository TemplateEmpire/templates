import type { Metadata } from "next";
import { Receipt, Camera, GitPullRequestArrow, FileCheck, AlertTriangle, Workflow } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/expense-management/" },
  title: "Expense Management",
  description: "Capture receipts with OCR, configure multi-level approval workflows, and enforce company-wide expense policies automatically.",
};

const FEATURES = [
  { icon: Camera, title: "Receipt capture", body: "Snap a photo or forward a receipt by email. Our OCR engine extracts merchant, amount, date, and tax. No manual entry." },
  { icon: GitPullRequestArrow, title: "Approval workflows", body: "Configure multi-level approval chains based on amount, department, or category. One-click approve or deny from desktop or mobile." },
  { icon: FileCheck, title: "Expense policies", body: "Set spend limits by category, enforce per-diem rules, flag duplicate receipts, and auto-reject out-of-policy expenses." },
  { icon: Workflow, title: "Automated routing", body: "Route expenses to the right approver automatically. Escalate stale approvals. No more chasing managers in Slack." },
  { icon: AlertTriangle, title: "Duplicate detection", body: "AI-powered duplicate detection catches the same receipt submitted twice, even if the photo angle or crop is different." },
  { icon: Receipt, title: "Reimbursement tracking", body: "Track every reimbursement from submission to payout. Employees see real-time status; finance teams see the full audit trail." },
];

export default function ExpenseManagementPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Receipt className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Expense management that runs itself
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              From receipt capture to reimbursement, {SITE_CONFIG.name} automates the entire expense lifecycle.
              Set the rules once. We enforce them every time.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
              <Link href="/contact/"><Button variant="outline" size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-card/50 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">How it works</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                { step: "1", title: "Capture", desc: "Snap a photo, forward an email, or auto-match a card transaction to its receipt." },
                { step: "2", title: "Review", desc: "Expenses route to the right approver. One-click approve from desktop or mobile push notification." },
                { step: "3", title: "Reconcile", desc: "Approved expenses sync to your GL automatically. Month-end close drops from days to hours." },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{s.step}</div>
                  <h3 className="font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature grid */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <h2 className="text-2xl font-bold text-foreground">Stop chasing receipts</h2>
            <p className="mt-4 text-muted-foreground">
              Start your 14-day free trial and see how {SITE_CONFIG.name} turns expense chaos into a smooth, automated workflow.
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
