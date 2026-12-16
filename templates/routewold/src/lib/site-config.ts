/*
 * DEMO_CONTENT
 * Routewold — site config + demo content.
 *
 * SITE is the single source of truth for brand name, tagline, URL, contact
 * addresses, social links, and legal entity. Developers rebrand by editing THIS
 * EXPORT only — the rest of the app reads through it.
 *
 * FEATURES, PRICING_TIERS, TESTIMONIALS, INTEGRATIONS, BLOG_POSTS,
 * COMPANY_STATS, COMPANY_VALUES below are fictional and must be replaced before
 * publishing.
 *
 * NOTE: This is the file — src/lib/site.ts re-exports from here.
 */
export const SITE = {
  name: "Routewold",
  tagline: "Every delivery, on command.",
  description:
    "Fleet management and logistics platform for modern supply chains. Live tracking, intelligent routing, and full warehouse visibility, all in one command centre.",
  url: "https://routewold.example",
  ogImage: "/og-image.png",
  themeKey: "routewold-theme",
  contact: {
    email: "hello@routewold.example",
    sales: "sales@routewold.example",
    support: "support@routewold.example",
    privacy: "privacy@routewold.example",
    legal: "legal@routewold.example",
    security: "security@routewold.example",
    careers: "careers@routewold.example",
    phone: "+44 20 7946 0958",
    address: "[REPLACE WITH YOUR REGISTERED OFFICE ADDRESS]",
  },
  social: {
    twitter: "https://twitter.com/routewold",
    linkedin: "https://linkedin.com/company/routewold",
    github: "https://github.com/routewold",
  },

  // ── Legal (pinned year for SSR-safe footer copyright) ──
  // `legal.company` is the kit's marketing legal name — used as the
  // copyright fallback when `legalEntity.companyName` still holds the
  // REPLACE-WITH placeholder. Developer can replace this string when they
  // rebrand the kit.
  legal: {
    company: "Routewold Ltd",
    year: "2026",
  },

  // ── Legal entity ──────────────
  // Full registered-entity block surfaced in the footer disclosure. Defaults
  // are deliberately obvious-fake so an unedited build is visibly wrong rather
  // than plausibly-real.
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
      agentEmail: "dmca@routewold.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** Logistics platforms commonly share PII with carrier partners and
     *  ad networks for retargeting — flip ccpa.doNotSell ON when wired. */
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

export const SITE_CONFIG = SITE;
