import {
  LayoutDashboard, List, Users, CalendarDays, Settings,
  Home, Wrench, DollarSign, BarChart3, FileText, TrendingUp,
  Building2, FolderOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, navigation,
 * and compliance scaffolding referenced throughout the kit.
 *
 * IMPORTANT: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 *
 * Replace mock listing / lead / market data via your PropTech API.
 */

export const SITE_CONFIG = {
  name: "Leasemoor",
  tagline: "List. Manage. Close.",
  description:
    "The platform powering modern real estate teams. Manage listings, nurture leads, and schedule showings, all in one beautiful workspace.",
  url: "https://leasemoor.example",
  ogImage: "/og.png",
  twitter: "@leasemoor",
  founder: "Leasemoor Technologies, Inc.",

  // ── Legal (pinned year for SSR-safe footer copyright) ──
  legal: {
    company: "Leasemoor Technologies, Inc.",
    year: "2026",
  },

  // ── Contact emails ─────────────────────────
  contact: {
    email: "hello@leasemoor.example",
    sales: "sales@leasemoor.example",
    privacy: "privacy@leasemoor.example",
    legal: "legal@leasemoor.example",
    security: "security@leasemoor.example",
    phone: "+44 20 7946 0923",
  },

  // ── Signed-in demo account (dashboard chrome — avatar + dropdown) ──
  // Single source for the placeholder authenticated user shown in the
  // app shell. Developers swap this for their real auth/session values.
  demoAccount: {
    name: "Jane Doe",
    initials: "JD",
    email: "jane@leasemoor.example",
  },

  // ── Legal entity ──────────────
  legalEntity: {
    companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
    companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
    placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
    registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
    jurisdiction: "REPLACE WITH YOUR JURISDICTION",
    vatNumber: "",
    regulator: "",
    regulatorNumber: "",
  },

  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@leasemoor.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** Real-estate platforms commonly share inquiry / lead PII with
     *  partner brokers and ad networks for retargeting — flip
     *  doNotSell ON when you wire that. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;

export const NAV_LINKS = [
  { label: "Features", href: "/features/" },
  { label: "Solutions", href: "/solutions/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "About", href: "/about/" },
  { label: "Blog", href: "/blog/" },
] as const;

export interface DashboardNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_NAV_LINKS: DashboardNavLink[] = [
  { label: "Dashboard", href: "/dashboard/", icon: LayoutDashboard },
  { label: "Portfolio", href: "/dashboard/portfolio/", icon: Building2 },
  { label: "Tenants", href: "/dashboard/tenants/", icon: Users },
  { label: "Leases", href: "/dashboard/leases/", icon: FileText },
  { label: "Maintenance", href: "/dashboard/maintenance/", icon: Wrench },
  { label: "Payments", href: "/dashboard/payments/", icon: DollarSign },
  { label: "Listings", href: "/dashboard/listings/", icon: List },
  { label: "Leads", href: "/dashboard/leads/", icon: Users },
  { label: "Vacancies", href: "/dashboard/vacancies/", icon: Home },
  { label: "Documents", href: "/dashboard/documents/", icon: FolderOpen },
  { label: "Reports", href: "/dashboard/reports/", icon: BarChart3 },
  { label: "Analytics", href: "/dashboard/analytics/", icon: TrendingUp },
  { label: "Schedule", href: "/dashboard/schedule/", icon: CalendarDays },
  { label: "Settings", href: "/dashboard/settings/", icon: Settings },
];

export const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/features/" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Solutions", href: "/solutions/" },
    { label: "Docs", href: "/docs/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
  ],
} as const;

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. next.config.ts has
// trailingSlash: true — every internal href uses the /path/ form.
export function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
  ];
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell or Share My Info", href: "/do-not-sell/" });
  }
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({ label: "Limit Use of My Sensitive Info", href: "/do-not-sell/#sensitive" });
  }
  if (
    SITE_CONFIG.regions.us &&
    SITE_CONFIG.compliance.dmca.agentName &&
    !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ label: "DMCA / Copyright", href: "/dmca/" });
  }
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      label: "Modern Slavery Statement",
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
    });
  }
  return links;
}
