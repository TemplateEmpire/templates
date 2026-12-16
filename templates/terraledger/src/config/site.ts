/* DEMO_CONTENT
 * ════════════════════════════════════════════════════════════════════
 *  SITE CONFIGURATION — CENTRAL BRANDING + GATE 17 CONFIG
 * ════════════════════════════════════════════════════════════════════
 *
 *  Change the values in this file to rebrand the entire template.
 *  This file is imported by layout.tsx (metadata), legal pages, and
 *  any component that needs configurable strings.
 *
 *  IMPORTANT for developers: this kit ships the *structural* scaffold for
 *  UK, EU, and US regulatory baselines. You are responsible for filling
 *  in real values, choosing which regions apply to your audience, and
 *  confirming wording with your own legal counsel. This is not legal
 *  advice. See COMPLIANCE.md for the full breakdown.
 *
 *  Every value below is illustrative "TerraLedger" branding wired into
 *  the kit so the demo renders a fully-branded ClimateTech
 *  experience. Developers rebrand by replacing every field with their own
 *  values before publishing. See DEMO_CONTENT.md for the full
 *  replacement checklist.
 *
 *  COLORS & VISUAL DESIGN → src/app/globals.css
 *  FONTS                  → src/app/layout.tsx  (next/font imports)
 *  BRANDING & CONTENT     → here ↓
 *
 * ════════════════════════════════════════════════════════════════════
 */
export const SITE_CONFIG = {
  // ── Core identity ────────────────────────────────────────────────
  name:        "TerraLedger",
  tagline:     "Carbon accounting & ESG reporting",
  description: "Ship audit-ready climate dashboards in days. Scope 1–3 tracking, CSRD report generation, and supply chain carbon mapping.",
  domain:      "terraledger.example",
  url:         "https://terraledger.example",

  // ── Contact emails ───────────────────────────────────────────────
  email: {
    legal:    "legal@terraledger.example",
    security: "security@terraledger.example",
    sales:    "sales@terraledger.example",
    dpo:      "dpo@terraledger.example",
    support:  "support@terraledger.example",
  },

  // ── Phone (optional — empty string hides the footer phone line) ──
  contact: {
    phone: "+44 20 7946 0174",
  },

  // ── Social links ─────────────────────────────────────────────────
  social: {
    twitter:  "", // CUSTOMISE: Add your Twitter/X URL
    github:   "", // CUSTOMISE: Add your GitHub URL
    linkedin: "", // CUSTOMISE: Add your LinkedIn URL
  },

  // ── Legal entity (compliance) ───────────────────────────────
  // Used by the footer registered-entity block and /privacy, /terms,
  // /cookie-policy. Defaults are deliberately obvious-fake so an
  // unedited build is visibly wrong rather than plausibly-real.
  legalEntity: {
    companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
    companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
    /** UK Companies Act §82 — distinct from registeredAddress. e.g. "Registered in England and Wales". */
    placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
    registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
    /** Used in /terms governing-law clause. */
    jurisdiction: "REPLACE WITH YOUR JURISDICTION",
    /** Empty string hides the VAT line in the footer. */
    vatNumber: "",
    /** Regulated-profession only (lawyers, doctors, architects, financial advisors).
     *  Leave empty if not regulated; footer hides the regulator line. */
    regulator: "",
    regulatorNumber: "",
  },

  // ── Operational legal references (existing) ─────────────────────
  // Preserved for /privacy, /terms, /security, /gdpr page references.
  legal: {
    /** EU entity for GDPR purposes; referenced from privacy/gdpr pages. */
    euEntity:            "REPLACE WITH YOUR EU ENTITY (e.g. TerraLedger EU Ltd, Ireland)",
    /** Public list of sub-processors. */
    subprocessorsUrl:    "https://terraledger.example/sub-processors",
    /** Public privacy-policy changelog. */
    privacyChangelogUrl: "https://terraledger.example/privacy/changelog",
  },

  // ── Regions you operate in ──────────────────────────────────────
  // Drives conditional rendering of region-specific footer links and
  // compliance components. Developer should switch off any region they
  // don't actually serve to avoid showing irrelevant disclosures.
  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  // ── Compliance scaffolding details ─────────────────────────────
  compliance: {
    /** US DMCA — Designated Agent contact (17 USC §512(c)(2)). */
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@terraledger.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map). */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    /** UK Modern Slavery Act 2015 §54 — mandatory for £36M+ turnover. */
    modernSlaveryStatementUrl: "",
  },

  // ── Cookie consent (compliance / ePrivacy / UK GDPR) ───────
  // The kit ships no analytics by default, so the banner is OFF.
  // Flip `enabled: true` once you wire actual analytics / marketing scripts.
  // When `enabled: true`, the consent component honours the GPC
  // (Global Privacy Control) browser signal — visitors with GPC are
  // auto-rejected for non-essential cookies without seeing the banner.
  // When `enabled: false`, neither the banner NOR GPC handling apply.
  cookieConsent: {
    enabled: false,
    version: 1,
  },

  // ── SEO / Open Graph ─────────────────────────────────────────────
  og: {
    image: "/og-image.svg",
    twitterCard: "summary_large_image" as const,
  },

  // ── Footer compliance chip (empty string hides the chip) ─────────
  // CUSTOMISE: Add your actual certifications or leave empty
  complianceChip: "",
} as const;
