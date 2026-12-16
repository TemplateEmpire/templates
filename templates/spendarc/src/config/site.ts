/* DEMO_CONTENT
 * ════════════════════════════════════════════════════════════════════
 *  SITE CONFIGURATION — CENTRAL BRANDING + GATE 17 CONFIG
 * ════════════════════════════════════════════════════════════════════
 *
 *  Single source of truth for brand strings, legal entity, and
 *  compliance scaffolding referenced throughout the kit.
 *
 *  IMPORTANT for developers: this kit ships the *structural* scaffold for
 *  UK, EU, and US regulatory baselines. You are responsible for filling
 *  in real values, choosing which regions apply to your audience, and
 *  confirming wording with your own legal counsel. This is not legal
 *  advice. See COMPLIANCE.md for the full breakdown.
 *
 *  COLORS & VISUAL DESIGN → src/app/globals.css
 *  FONTS                  → src/app/layout.tsx  (next/font imports)
 *  BRANDING & CONTENT     → here ↓
 *
 * ════════════════════════════════════════════════════════════════════
 */

export const SITE_CONFIG = {
  // ── Core identity ────────────────────────────────────────────────
  name:        "SpendArc",
  tagline:     "B2B spend management your finance team will trust",
  description: "SpendArc gives finance teams real-time visibility into every dollar, from virtual cards to multi-currency ledgers. Designed for teams that demand precision and control.",
  // CUSTOMISE: replace with your production domain, e.g. "yourdomain.com"
  domain:      "spendarc.example",
  // CUSTOMISE: replace with your production URL, e.g. "https://yourdomain.com"
  url:         "https://spendarc.example",

  // ── Contact emails ───────────────────────────────────────────────
  // CUSTOMISE: replace all email addresses with your own
  email: {
    legal:    "legal@spendarc.example",
    security: "security@spendarc.example",
    sales:    "sales@spendarc.example",
    dpo:      "dpo@spendarc.example",
    support:  "support@spendarc.example",
    careers:  "careers@spendarc.example",
  },

  // ── General contact ──────────────────────────────────────────────
  // CUSTOMISE: replace with your general contact email
  contact: {
    email: "contact@spendarc.example",
    // This number is in the range reserved for fictional use.
    phone: "+1 (555) 010-0142",
  },

  // ── Social links ─────────────────────────────────────────────────
  social: {
    twitter:  "/#",
    github:   "/#",
    linkedin: "/#",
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

  // ── Copyright year ───────────────────────────────────────────────
  // Static string — avoids build-time vs runtime hydration mismatch.
  // Update each year or use `new Date().getFullYear().toString()` at runtime
  // if you have a client-rendered copyright line.
  // CUSTOMISE: update each year
  copyrightYear: "2026",

  // ── Operational legal references (existing) ─────────────────────
  // Preserved for /privacy, /terms, /security, /gdpr page references.
  legal: {
    /** EU entity for GDPR purposes. */
    euEntity:            "REPLACE WITH YOUR EU ENTITY (e.g. YourCompany EU Ltd, Ireland)",
    /** Public list of sub-processors. CUSTOMISE: replace with your sub-processors page URL */
    subprocessorsUrl:    "https://spendarc.example/sub-processors",
    /** Public privacy-policy changelog. CUSTOMISE: replace with your privacy changelog URL */
    privacyChangelogUrl: "https://spendarc.example/privacy/changelog",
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
      // CUSTOMISE: replace with your DMCA designated agent email
      agentEmail: "dmca@spendarc.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /**
     * Set to `true` if your business is a regulated financial services provider
     * subject to licencing requirements (e.g. money transmitter, EMI, payment
     * institution). When false, the regulated-services claim on /terms is hidden.
     * CUSTOMISE: set to true only if you are a regulated entity
     */
    isRegulated: false as boolean,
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
  // When `enabled: true`, the consent component honours the GPC (Global
  // Privacy Control) browser signal — visitors with GPC are auto-rejected
  // for non-essential cookies without seeing the banner. When `enabled:
  // false`, neither the banner NOR GPC handling apply.
  cookieConsent: {
    enabled: false,
    version: 1,
  },

  // ── SEO / Open Graph ─────────────────────────────────────────────
  og: {
    image: "/og-image.png",
    twitterCard: "summary_large_image" as const,
  },
} as const;
