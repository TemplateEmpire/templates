/* DEMO_CONTENT — the integration cards below list real HR-tech vendor
 * names (chat, recruiting, payroll, identity, e-signature,
 * Deel, QuickBooks, etc.) with concrete capability claims ("two-way
 * sync", "one-click importer", "5,000+ apps", "SCIM provisioning",
 * "SAML SSO"). The kit ships ZERO working OAuth flows, SDK adapters,
 * webhook handlers, or sync code for any of these vendors — the rows
 * exist purely to populate the marketing grid in the demo build.
 *
 * Before publishing this site you MUST either (a) implement each
 * integration and confirm the capability copy is accurate, or (b)
 * replace these rows with the integrations your product actually
 * supports (or remove the page entirely). Publishing unverified
 * vendor-integration claims is deceptive-advertising risk and may
 * also breach the named vendors' trademark / brand-usage policies. */

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Integrations",
  description:
    "Crewholt connects to the HR tools your team already uses: chat, calendar, ATS, payroll, SSO, e-signature, and accounting.",
};

const INTEGRATIONS = [
  { name: "Team Chat", category: "Communication", desc: "Push leave approvals, review reminders, and onboarding milestones to your team channel." },
  { name: "Calendar & Identity Suite", category: "Productivity", desc: "Provision user accounts on hire, sync PTO to team calendars, and revoke access on offboarding." },
  { name: "ATS Sync", category: "Recruiting", desc: "Two-way candidate sync, so pipeline, scorecards and offer status stay aligned across systems." },
  { name: "Payroll Provider", category: "Payroll", desc: "Push approved compensation, deductions, and pay-period changes to your payroll run." },
  { name: "SSO & SCIM", category: "Identity", desc: "SAML 2.0 single sign-on plus SCIM 2.0 user-lifecycle provisioning for enterprise tenants." },
  { name: "HRIS Sync", category: "HRIS", desc: "One-click importer for employee records, with reverse-sync for org-chart edits made in Crewholt." },
  { name: "Project Tools", category: "Project Management", desc: "Auto-assign onboarding boards and post pulse-survey results to project workspaces." },
  { name: "Automation Platform", category: "Automation", desc: "Trigger no-code workflows from any Crewholt event: webhooks, REST, and scheduled jobs." },
  { name: "Internal Chat", category: "Communication", desc: "Second-channel notifications and slash commands for managers running 1:1 cadence." },
  { name: "E-Signature", category: "Documents", desc: "Send offer letters, policy attestations, and contract amendments for legally-binding e-signature." },
  { name: "Global Payroll", category: "Global Payroll", desc: "EOR and contractor payments in several currencies, with currency conversion and tax-residency handling." },
  { name: "Accounting", category: "Accounting", desc: "Journal-entry sync for payroll runs, benefits costs, and headcount accruals." },
];

export default function IntegrationsPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-14">
            <Badge variant="rose" className="mb-5">
              Integrations
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Connects to your stack
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              Crewholt works with the tools you already use. No rip-and-replace
              required.
            </p>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-int"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {INTEGRATIONS.map((item) => (
              <div
                key={item.name}
                className="sr-int panel p-5 hover:border-(--border-hover) transition-all"
                style={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-(--text-primary) text-sm">
                    {item.name}
                  </h3>
                  <Badge variant="default" className="text-[10px]">
                    {item.category}
                  </Badge>
                </div>
                <p className="text-xs text-(--text-secondary) leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </ScrollReveal>

          <div className="mt-12 text-center">
            <Button variant="default" size="lg" asChild>
              <Link href="/register/">
                Get started free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
