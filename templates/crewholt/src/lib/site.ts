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
 * Replace mock employee / org-chart / payroll data via your HRIS API.
 */

export const SITE_CONFIG = {
  name: "Crewholt",
  tagline: "The people platform built for growth",
  description:
    "Crewholt brings hiring, onboarding, performance, and team management into one HR platform.",
  url: "https://crewholt.example",
  legal: {
    company: "Crewholt Ltd",
    year: "2026",
  },
  // Leave a link empty to hide it in the footer.
  social: {
    linkedin: "" as string,
    x: "" as string,
    github: "" as string,
  },

  // ── Contact emails ─────────────────────────
  contact: {
    email: "hello@crewholt.example",
    sales: "sales@crewholt.example",
    privacy: "privacy@crewholt.example",
    legal: "legal@crewholt.example",
    security: "security@crewholt.example",
    phone: "+44 20 7946 0748",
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

  // ── Regions you operate in ──────────────────────────────────────
  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  // ── Compliance scaffolding details ─────────────────────────────
  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@crewholt.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  // ── Cookie consent ── Kit ships no analytics by default, so the banner is
  // OFF. Flip `enabled: true` once you wire actual analytics / marketing
  // scripts.
  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features/", label: "Features" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
] as const;

export const DASHBOARD_NAV_LINKS = [
  { href: "/dashboard/", label: "People Dashboard", icon: "layout-dashboard" },
  { href: "/dashboard/directory/", label: "Directory", icon: "users" },
  { href: "/dashboard/org-chart/", label: "Org Chart", icon: "git-branch" },
  { href: "/dashboard/leave/", label: "Leave / PTO", icon: "calendar" },
  { href: "/dashboard/performance/", label: "Performance", icon: "bar-chart-3" },
  { href: "/dashboard/recruitment/", label: "Recruitment", icon: "briefcase" },
  { href: "/dashboard/payroll/", label: "Payroll", icon: "wallet" },
  { href: "/dashboard/benefits/", label: "Benefits", icon: "heart" },
  { href: "/dashboard/onboarding/", label: "Onboarding", icon: "rocket" },
  { href: "/dashboard/reports/", label: "Reports", icon: "pie-chart" },
  { href: "/dashboard/team/", label: "Teams", icon: "users-round" },
  { href: "/dashboard/approvals/", label: "Approvals", icon: "check-circle" },
  { href: "/dashboard/settings/", label: "Settings", icon: "settings" },
] as const;
