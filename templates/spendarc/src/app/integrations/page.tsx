import type { Metadata } from "next";
import { Plug, ArrowRight } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Integrations",
  description: `Connect ${SITE_CONFIG.name} with your accounting, ERP, and team-chat stack. Two-way sync keeps your financial data consistent everywhere.`,
};

/* DEMO_CONTENT: sample connectors, described by type. Name a third-party product
 * only if you support it and are allowed to use its trade mark. */
const INTEGRATIONS = [
  {
    name: "Accounting sync",
    category: "Accounting",
    description: "Two-way sync for transactions, journal entries, vendor records, and GL codes. Supports multi-entity mapping.",
    status: "Live",
  },
  {
    name: "Bills and bank rules",
    category: "Accounting",
    description: "Auto-push expenses as bills or spend money transactions. Bank reconciliation matching included.",
    status: "Live",
  },
  {
    name: "ERP connector",
    category: "ERP",
    description: "Full ERP sync: journal entries, vendor credits, purchase orders, and custom segments.",
    status: "Live",
  },
  {
    name: "Team chat approvals",
    category: "Communication",
    description: "Real-time notifications for approvals, budget alerts, and card activity. Approve expenses directly from chat.",
    status: "Live",
  },
  {
    name: "Channel alerts",
    category: "Communication",
    description: "Approval notifications and budget alerts delivered to team channels. Action cards for one-click approve/deny.",
    status: "Live",
  },
  {
    name: "Multi-entity ERP",
    category: "ERP",
    description: "Multi-entity journal sync with dimension mapping. Supports statistical accounts and allocations.",
    status: "Beta",
  },
  {
    name: "Travel bookings",
    category: "Travel & Expense",
    description: "Import travel bookings and match against card transactions. Eliminate duplicate expense claims.",
    status: "Beta",
  },
  {
    name: "Workflow automation",
    category: "Automation",
    description: `Connect ${SITE_CONFIG.name} to your no-code automation stack. Trigger workflows on new expenses, approvals, or card events.`,
    status: "Live",
  },
  {
    name: "Bank linking",
    category: "Banking",
    description: "Secure bank account linking for ACH reimbursements and real-time balance verification.",
    status: "Live",
  },
];

export default function IntegrationsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Plug className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Integrations
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              {SITE_CONFIG.name} connects to the tools your finance team already uses. Two-way sync keeps
              your data consistent. No manual exports, no copy-paste.
            </p>
          </div>
        </section>

        {/* Integration grid */}
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-2xl font-bold text-foreground">Available integrations</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {INTEGRATIONS.map((intg) => (
                <div key={intg.name} className="flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{intg.name}</h3>
                      <span className="text-xs text-muted-foreground">{intg.category}</span>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      intg.status === "Live"
                        ? "bg-[var(--credit)] text-[var(--credit-foreground)]"
                        : "bg-[var(--warning)] text-[var(--warning-foreground)]"
                    }`}>
                      {intg.status}
                    </span>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">{intg.description}</p>
                  <Link href="/docs/" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Learn more<span className="sr-only"> about {intg.name}</span> <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* API CTA */}
        <section className="border-t border-border bg-secondary/30 py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Need a custom integration?</h2>
            <p className="mt-4 text-muted-foreground">
              Our RESTful API with full OpenAPI docs lets you build anything. Webhook support for real-time events included.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/docs/"><Button size="lg">API documentation</Button></Link>
              <Link href="/contact/"><Button variant="outline" size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
