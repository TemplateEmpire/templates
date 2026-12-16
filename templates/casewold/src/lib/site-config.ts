/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, and compliance
 * scaffolding referenced throughout the kit.
 *
 * IMPORTANT: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 */

export const SITE_CONFIG = {
  name: "Casewold",
  tagline: "Every matter. Every minute. Managed.",
  url: "https://casewold.example",

  // ── Footer copyright ──────────────────────────────────────────────
  legal: {
    company: "REPLACE WITH YOUR COMPANY NAME",
    year: "2026",
  },

  // ── Legal entity ────────────────────────────────────────────────
  // Defaults are deliberately obvious-fake so an unedited build is
  // visibly wrong rather than plausibly-real.
  legalEntity: {
    companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
    companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
    /** UK Companies Act §82 — e.g. "Registered in England and Wales". */
    placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
    registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
    /** Used in /terms governing-law clause. */
    jurisdiction: "REPLACE WITH YOUR JURISDICTION",
    /** Empty string hides the VAT line in the footer. */
    vatNumber: "",
    /** Regulated-profession only — lawyers using this kit may want to list
     *  their SRA number here. Leave empty if not regulated. */
    regulator: "",
    regulatorNumber: "",
  },

  // ── Regions you operate in ──────────────────────────────────────
  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  // ── Compliance scaffolding ─────────────────────────────────────
  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "REPLACE WITH DESIGNATED AGENT EMAIL",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  metadata: {
    title: "Casewold: Legal Practice Management Software",
    description:
      "Matter tracking, time billing, document vault, and client management for modern law firms. Every matter. Every minute. Managed.",
    keywords: [
      "legal practice management",
      "law firm software",
      "matter tracking",
      "legal billing",
      "document vault",
      "legal tech",
    ],
  },

  api: {
    baseUrl: "https://api.casewold.example/v1",
    docsUrl: "https://docs.casewold.example",
    sdkPackage: "@your-org/sdk",
  },

  contact: {
    email: "hello@example.com",
    sales: "sales@example.com",
    privacy: "privacy@example.com",
    legal: "legal@example.com",
    security: "security@example.com",
    status: "status@example.com",
    careers: "jobs@example.com",
  },

  // ── Cookie consent ────────────────────────────────────────────
  cookieConsent: {
    enabled: false,
    version: 1,
  },

  social: {
    twitter: "" as string,
    github: "" as string,
    linkedin: "" as string,
    discord: "" as string,
  },
} as const;

// ── Top navigation ──────────────────────────────────────────────
export const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/security/", label: "Security" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
] as const;
