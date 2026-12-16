import type { Metadata } from "next";
import { BookOpen, Layers, CalendarCheck, RefreshCcw, Tag, FileSpreadsheet } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/reconciliation/" },
  title: "Reconciliation",
  description: "Auto-categorise transactions, accelerate month-end close, and sync to your ERP in real time. Eliminate manual reconciliation.",
};

const FEATURES = [
  { icon: Tag, title: "Auto-categorisation", body: "AI-powered rules assign GL codes and categories to every transaction. Learns from your corrections and gets smarter over time." },
  { icon: CalendarCheck, title: "Month-end close", body: "One-click close with pre-flight checks: unmatched receipts, uncategorised expenses, and open approvals are surfaced before you commit." },
  { icon: RefreshCcw, title: "ERP sync", body: "Two-way sync with QuickBooks, Xero, and NetSuite. Journal entries, vendor credits, and payment records push automatically." },
  { icon: Layers, title: "Three-way matching", body: "Match purchase orders, invoices, and receipts automatically. Discrepancies are flagged for review, not silently ignored." },
  { icon: FileSpreadsheet, title: "Export & reporting", body: "Export reconciliation reports as CSV, PDF, or directly into your accounting software. Every field is auditable." },
  { icon: BookOpen, title: "Multi-entity support", body: "Reconcile across subsidiaries, currencies, and legal entities from a single dashboard. Consolidated and entity-level views." },
];

export default function ReconciliationPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Close the books in hours, not days
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              {SITE_CONFIG.name} auto-categorises every transaction, matches receipts to line items, and syncs to your
              ERP in real time. Month-end close has never been this painless.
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
                { value: "86%", label: "Faster month-end close" },
                { value: "97%", label: "Auto-categorisation accuracy" },
                { value: "0", label: "Manual journal entries" },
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
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Reconciliation features</h2>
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
            <h2 className="text-2xl font-bold text-foreground">End the spreadsheet nightmare</h2>
            <p className="mt-4 text-muted-foreground">
              Start your 14-day free trial and cut your reconciliation time by 86%.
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
