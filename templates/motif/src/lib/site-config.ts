/**
 * Brand, contact and legal details for Motif. Start here when you rebrand, and
 * replace every "REPLACE WITH" value before you publish.
 */

export const SITE_CONFIG = {
  name: "Motif",
  tagline: "A digital practice for brands with something to say",
  url: "https://motif.example",

  metadata: {
    title: "Motif | A Digital Practice",
    description: "A design studio site with case studies, services, a journal and a contact form.",
    keywords: ["agency", "design", "nextjs"],
  },

  contact: {
    email: "hello@motif.example",
    sales: "sales@motif.example",
    privacy: "privacy@motif.example",
    legal: "legal@motif.example",
    security: "security@motif.example",
    status: "status@motif.example",
    careers: "jobs@motif.example",
  },

  social: {
    twitter: "https://twitter.com/motif",
    github: "https://github.com/motif",
    linkedin: "https://linkedin.com/company/motif",
    discord: "https://discord.gg/motif",
  },

  // ── Legal entity (UK Companies Act §82 + GDPR Art 13/14) ─────────
  // Defaults are deliberately-broken placeholders so an unedited kit
  // fails audit loudly rather than shipping with wrong legal details.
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

  // ── Regions served ────────────────────────────────────────────────
  // Set to false for regions you do not serve — gates footer links and
  // compliance page rendering for CCPA / DMCA / Modern Slavery.
  regions: ["uk", "eu", "us"] as string[],

  // ── Compliance settings ──────────────────────────────────────────
  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@motif.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  // ── Cookie consent ────────────────────────────────────────────────
  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;
