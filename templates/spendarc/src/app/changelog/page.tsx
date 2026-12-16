import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: `See what's new in ${SITE_CONFIG.name}: recent releases, improvements, and bug fixes.`,
};

const RELEASES = [
  {
    version: "2.14.0",
    date: "April 3, 2026",
    tag: "Feature",
    items: [
      "AI-powered expense categorisation now supports 200+ merchant categories",
      "New budget variance alerts with team chat and workspace notification integrations",
      "Multi-currency invoices: create and send invoices in any of 50+ supported currencies",
    ],
  },
  {
    version: "2.13.2",
    date: "March 21, 2026",
    tag: "Improvement",
    items: [
      "Dashboard load time reduced by 40% with server-side data streaming",
      "Improved receipt OCR accuracy for handwritten receipts",
      "Card issuance API now returns the full card object in the response",
    ],
  },
  {
    version: "2.13.0",
    date: "March 8, 2026",
    tag: "Feature",
    items: [
      "SCIM 2.0 provisioning for enterprise SSO customers",
      "Custom approval matrices: route expenses based on any combination of amount, category, and department",
      "Three-way PO matching for invoice reconciliation",
    ],
  },
  {
    version: "2.12.1",
    date: "February 24, 2026",
    tag: "Fix",
    items: [
      "Fixed a race condition in real-time balance updates during high-volume card usage",
      "Corrected FX rate display for JPY and KRW (zero-decimal currencies)",
      "Resolved a PDF export issue where long vendor names were truncated",
    ],
  },
  {
    version: "2.12.0",
    date: "February 10, 2026",
    tag: "Feature",
    items: [
      "Scheduled reports: automatically deliver CSV or PDF reports to any email on a recurring schedule",
      "Vendor intelligence dashboard: surface duplicate subscriptions and price increase alerts",
      "New onboarding wizard for faster first-time setup",
    ],
  },
  {
    version: "2.11.0",
    date: "January 27, 2026",
    tag: "Feature",
    items: [
      "NetSuite two-way sync (beta): journal entries, vendor credits, and payment records",
      "Department-level budget vs actual tracking with drill-down",
      "Mobile app: swipe-to-approve in the approval queue",
    ],
  },
];

function tagColor(tag: string): string {
  switch (tag) {
    case "Feature": return "bg-primary/10 text-primary";
    case "Improvement": return "bg-[color-mix(in_srgb,var(--credit)_15%,transparent)] text-[var(--credit)]";
    case "Fix": return "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function ChangelogPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="border-b border-border py-16 text-center">
          <h1 className="text-4xl font-bold text-foreground">Changelog</h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            A running log of new features, improvements, and fixes shipped to {SITE_CONFIG.name}.
          </p>
        </section>

        {/* Timeline */}
        <section className="py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="relative border-l border-primary/30 pl-8 space-y-12">
              {RELEASES.map((r) => (
                <div key={r.version} className="relative">
                  <div className="absolute -left-[calc(2rem+5px)] h-2.5 w-2.5 rounded-full border-2 border-primary bg-background ring-4 ring-background" />
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-mono text-sm font-bold text-foreground">v{r.version}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tagColor(r.tag)}`}>{r.tag}</span>
                    <span className="text-xs text-muted-foreground">{r.date}</span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {r.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
