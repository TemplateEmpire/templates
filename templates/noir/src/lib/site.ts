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
 * Replace mock product/collection data via your commerce API.
 */

export const SITE_CONFIG = {
  name: "Noir",
  tagline: "A small wardrobe, made well.",
  description:
    "Coats, dresses, tailoring and bags, released in small drops and made to be worn for years.",
  url: "https://noir-studio.example",
  legal: {
    company: "Noir Studio",
    year: "2026",
  },
  // Leave a link empty to hide it in the footer.
  social: {
    instagram: "" as string,
    pinterest: "" as string,
    email: "hello@noir-studio.example",
  },

  // ── Contact emails ─────────────────────────
  // Used by /privacy, /terms, /accessibility, /cookie-policy, /dmca,
  // /do-not-sell. Defaults are obvious-fake placeholders.
  contact: {
    email: "hello@noir-studio.example",
    sales: "sales@noir-studio.example",
    privacy: "privacy@noir-studio.example",
    legal: "legal@noir-studio.example",
    security: "security@noir-studio.example",
    phone: "+44 20 7946 0520",
  },

  // ── Legal entity ──────────────────────────────────────
  // Used by the footer registered-entity block and /privacy, /terms,
  // /cookie-policy. Defaults are deliberately obvious-fake so an unedited
  // build is visibly wrong rather than plausibly-real.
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
      agentEmail: "dmca@noir-studio.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map).
     *  doNotSell: render the "Do Not Sell or Share My Personal Info" link.
     *    E-commerce sites that share PII with ad networks for behavioural
     *    retargeting commonly need this — flip ON when wiring real ads.
     *  sensitivePII: render the "Limit the Use of My Sensitive PII" link.
     *    Required only if you collect precise geolocation, race, health,
     *    biometric, sexual-orientation, immigration-status, or similar. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    /** UK Modern Slavery Act 2015 §54 — mandatory for £36M+ turnover.
     *  Provide a URL to the published statement, or leave empty to hide. */
    modernSlaveryStatementUrl: "",
  },

  // ── Cookie consent ── The kit ships no analytics by default, so the banner
  // is OFF. Flip `enabled: true` once you wire actual analytics / marketing
  // scripts. Bump `version` to re-prompt all returning users on a policy
  // change. When `enabled: true`, the consent component honours the GPC
  // (Global Privacy Control) browser signal — visitors with GPC are
  // auto-rejected for non-essential cookies without seeing the banner
  // (required by California, Colorado, Connecticut). When `enabled: false`,
  // neither the banner NOR GPC handling apply — the kit ships no analytics in
  // that mode, so there's nothing non-essential to gate. If you wire analytics
  // while keeping the banner disabled, you must add GPC handling yourself (see
  // analytics-scripts.tsx).
  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;

export const NAV_LINKS = [
  { href: "/collection/", label: "Collection" },
  { href: "/lookbook/", label: "Campaign" },
  { href: "/about/", label: "Brand" },
  { href: "/contact/", label: "Visit" },
] as const;
