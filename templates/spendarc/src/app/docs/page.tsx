
import Link from "next/link";
import {
  Rocket,
  CreditCard,
  Receipt,
  BookOpen,
  BarChart3,
  Plug,
  ArrowRight,
  FileText,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

const DOC_SECTIONS = [
  {
    icon: Rocket,
    title: "Getting Started",
    description:
      "Create your account, issue your first virtual card, and connect a bank account in under five minutes.",
    links: [
      { label: "Quick-start guide", href: "#" },
      { label: "Connect your bank", href: "#" },
      { label: "Invite teammates", href: "#" },
    ],
  },
  {
    icon: CreditCard,
    title: "Cards & Payments",
    description:
      "Issue virtual and physical cards, set per-card spending limits, freeze or revoke cards instantly, and manage merchant locks.",
    links: [
      { label: "Virtual card basics", href: "#" },
      { label: "Spending limits", href: "#" },
      { label: "Card controls", href: "#" },
    ],
  },
  {
    icon: Receipt,
    title: "Expense Management",
    description:
      "Capture receipts via mobile, configure multi-level approval workflows, and enforce company-wide expense policies.",
    links: [
      { label: "Receipt capture", href: "#" },
      { label: "Approval workflows", href: "#" },
      { label: "Expense policies", href: "#" },
    ],
  },
  {
    icon: BookOpen,
    title: "Ledger & Reconciliation",
    description:
      "Real-time transaction feed with auto-categorisation, multi-currency support, and one-click month-end close.",
    links: [
      { label: "Transaction ledger", href: "#" },
      { label: "Auto-categorisation", href: "#" },
      { label: "Month-end close", href: "#" },
    ],
  },
  {
    icon: BarChart3,
    title: "Analytics & Reporting",
    description:
      "Spend dashboards, budget-vs-actual tracking, cash flow forecasting, and exportable reports for your CFO.",
    links: [
      { label: "Spend dashboards", href: "#" },
      { label: "Budget tracking", href: "#" },
      { label: "Cash flow forecasting", href: "#" },
    ],
  },
  {
    icon: Plug,
    title: "API & Integrations",
    description:
      "RESTful API with full OpenAPI docs. Native sync with QuickBooks, Xero, and NetSuite. Webhook support for real-time events.",
    links: [
      { label: "REST API reference", href: "#" },
      { label: "Accounting sync", href: "#" },
      { label: "Webhooks", href: "#" },
    ],
  },
];

const POPULAR_GUIDES = [
  {
    title: "Issue your first virtual card",
    description:
      "Go from zero to a working virtual card in under two minutes. Includes spend limits, merchant locks, and team assignment.",
    href: "#",
  },
  {
    title: "Set up approval workflows",
    description:
      "Configure multi-level approval chains so every expense above your threshold gets reviewed before it clears.",
    href: "#",
  },
  {
    title: "Connect your accounting software",
    description:
      "Sync transactions to QuickBooks, Xero, or NetSuite automatically. Eliminate manual data entry and reconciliation errors.",
    href: "#",
  },
];

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="border-b border-border py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-in mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h1 className="animate-fade-up text-4xl font-bold text-foreground sm:text-5xl">
              Documentation
            </h1>
            <p
              className="animate-fade-in mx-auto mt-4 max-w-xl text-lg text-muted-foreground"
              style={{ animationDelay: "100ms" }}
            >
              Everything you need to get started with {SITE_CONFIG.name}, manage your
              spend, and integrate with your existing tools.
            </p>
          </div>
        </section>

        {/* Documentation sections grid */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {DOC_SECTIONS.map((section, i) => (
                <div
                  key={section.title}
                  className="animate-fade-up group flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <section.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {section.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {section.description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-border pt-4">
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="inline-flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary/80"
                        >
                          <ArrowRight className="h-3 w-3" />
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Popular guides */}
        <section className="border-t border-border bg-secondary/30 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="animate-fade-up mb-10 text-center text-2xl font-bold text-foreground">
              Popular guides
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {POPULAR_GUIDES.map((guide, i) => (
                <div
                  key={guide.title}
                  className="animate-fade-up"
                  style={{ animationDelay: `${100 + i * 80}ms` }}
                >
                  <Link
                    href={guide.href}
                    className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                  >
                    <h3 className="font-semibold text-foreground group-hover:text-primary">
                      {guide.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm text-muted-foreground">
                      {guide.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      Read guide
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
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
