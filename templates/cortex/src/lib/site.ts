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
 * Replace mock agent / metric / activity-log data via your API.
 */

export const SITE_CONFIG = {
  name: "Cortex",
  tagline: "Orchestrate. Monitor. Govern.",
  description:
    "The complete infrastructure platform for building, monitoring, and governing multi-agent AI systems at production scale.",
  url: "https://cortex.example",
  legal: {
    company: "Cortex AI, Inc.",
    year: "2026",
  },
  // Leave a link empty to hide it in the footer.
  social: {
    github: "" as string,
    x: "" as string,
    discord: "" as string,
  },

  // ── Contact emails ─────────────────────────
  contact: {
    email: "hello@cortex.example",
    sales: "sales@cortex.example",
    privacy: "privacy@cortex.example",
    legal: "legal@cortex.example",
    security: "security@cortex.example",
    phone: "+44 20 7946 0637",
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
      agentEmail: "dmca@cortex.example",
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
  { href: "/integrations/", label: "Integrations" },
  { href: "/enterprise/", label: "Enterprise" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/blog/", label: "Blog" },
] as const;

export const DASHBOARD_NAV_LINKS = [
  { href: "/dashboard/", label: "Agent Fleet", icon: "cpu" },
  { href: "/dashboard/trace/", label: "Trace Log", icon: "git-branch" },
  { href: "/dashboard/analytics/", label: "Analytics", icon: "bar-chart-3" },
  { href: "/dashboard/approvals/", label: "Approvals", icon: "shield-check" },
  { href: "/dashboard/workflow/", label: "Workflow DAG", icon: "share-2" },
  { href: "/dashboard/knowledge-base/", label: "Knowledge Base", icon: "database" },
  { href: "/dashboard/models/", label: "Models", icon: "brain" },
  { href: "/dashboard/context/", label: "Context Viewer", icon: "layers" },
  { href: "/dashboard/logs/", label: "Run Logs", icon: "terminal" },
  { href: "/dashboard/api-keys/", label: "API Keys", icon: "key" },
  { href: "/dashboard/team/", label: "Team", icon: "users" },
  { href: "/dashboard/billing/", label: "Billing", icon: "credit-card" },
  { href: "/dashboard/settings/", label: "Settings", icon: "settings" },
] as const;
