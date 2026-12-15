/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, and compliance
 * scaffolding referenced throughout the kit.
 *
 * IMPORTANT for developers: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 *
 * The `legal.*` surface is retained for backwards compatibility with
 * existing pages (privacy/terms/security/hipaa) that reference the
 * jurisdiction and HIPAA officer. The `legalEntity.*` surface is the
 * Registered-entity block used by the footer
 * disclosure and Companies Act §82 obligations. Developers should fill in
 * both consistently.
 */

export const SITE_CONFIG = {
  name: "PulseCare",
  tagline: "The clinical portal your patients will trust",
  description:
    "PulseCare delivers HIPAA-compliant telehealth infrastructure, from patient portals to provider scheduling and health analytics. Built for modern care teams.",
  domain: "pulsecare.example",
  url: "https://pulsecare.example",
  email: {
    legal: "legal@pulsecare.example",
    security: "security@pulsecare.example",
    sales: "sales@pulsecare.example",
    support: "support@pulsecare.example",
    privacy: "privacy@pulsecare.example",
  },
  social: {
    twitter: "/#",
    linkedin: "/#",
  },
  legal: {
    companyFull: "PulseCare, Inc.",
    jurisdiction: "State of Delaware",
    incorporatedIn: "United States",
    hipaaOfficer: "compliance@pulsecare.example",
    /** Marketing brand — used as the footer copyright-row fallback when
     *  `legalEntity.companyName` still holds the obvious-fake "REPLACE WITH"
     *  placeholder. Kept distinct from `companyFull` so the registered-
     *  entity disclosure block can display the placeholder verbatim
     *  (audit signal) while the bottom-row copyright stays polished. */
    company: "PulseCare",
    /** Pinned-string copyright year — developer updates manually each January.
     *  Pinned (not `new Date().getFullYear()`) because that would
     *  hydration-mismatch on the New Year boundary in client components. */
    year: "2026",
  },

  // ── Top navigation ──────────────────────────────────────────────
  // Single source of truth for the primary nav (was inline in
  // site-header.tsx). Order matters — first link is leftmost.
  nav: [
    { label: "Pricing", href: "/pricing/" },
    { label: "Docs", href: "/docs/" },
    { label: "Blog", href: "/blog/" },
    { label: "About", href: "/about/" },
  ] as const,

  // ── Legal entity ──────────────────────────────────────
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
    /** Registered-entity contact email — rendered in the footer §82 disclosure block.
     *  Distinct from email.support (which is the developer-facing help address). */
    contact: {
      email: "REPLACE WITH YOUR CONTACT EMAIL",
      phone: "+44 20 7946 0362",
    },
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
    /** US DMCA — Designated Agent contact (17 USC §512(c)(2)).
     *  Required ONLY if you publish user-uploaded content. The kit
     *  ships no UGC; defaults are placeholders so your /dmca page
     *  is structurally correct from day one. Register your agent
     *  with the US Copyright Office before publishing. */
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@pulsecare.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map).
     *  doNotSell: render the "Do Not Sell or Share My Personal Info" link.
     *    Required when you sell or share PII for cross-context behavioural
     *    advertising. Health data is generally not sold; ships OFF.
     *  sensitivePII: render the "Limit the Use of My Sensitive PII" link.
     *    Health data IS sensitive PII under CPRA; flip ON when you wire
     *    real PHI handling. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    /** UK Modern Slavery Act 2015 §54 — mandatory for £36M+ turnover.
     *  Provide a URL to the published statement, or leave empty to hide. */
    modernSlaveryStatementUrl: "",
    /** HIPAA compliance badge — set true only once you have a valid BAA,
     *  audit logs, breach notification procedures, and designated Privacy
     *  Officer. Ships false so the default build shows no claim. */
    hipaaEnabled: false,
    /** SOC 2 Type II badge — set true only after your report is issued by
     *  a licensed CPA firm. Ships false for the same reason. */
    soc2Enabled: false,
  },

  // ── Cookie consent (ePrivacy / UK GDPR / DUAA 2025) ──
  // The kit ships no analytics by default, so the banner is OFF.
  // Flip `enabled: true` once you wire actual analytics / marketing scripts.
  // Bump `version` to re-prompt all returning users on a policy change.
  // When `enabled: true`, the consent component honours the GPC (Global
  // Privacy Control) browser signal — visitors with GPC are auto-rejected
  // for non-essential cookies without seeing the banner (required by
  // California, Colorado, Connecticut). When `enabled: false`, neither
  // the banner NOR GPC handling apply — the kit ships no analytics in
  // that mode, so there's nothing non-essential to gate. If you wire
  // analytics while keeping the banner disabled, you must add GPC
  // handling yourself (see analytics-scripts.tsx).
  cookieConsent: {
    enabled: false,
    version: 1,
  },

  og: {
    image: "/og-image.png",
    twitterCard: "summary_large_image" as const,
  },
} as const;
