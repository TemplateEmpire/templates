/* DEMO_CONTENT */

export const SITE_CONFIG = {
  name: "Forge",
  tagline: "Developer platform",
  /* Used as the footer brand-block blurb; set to a one-sentence pitch. */
  footerBlurb: "APIs, SDKs, and developer tools that scale with your ambition.",
  // [CUSTOMISE: replace with your actual domain before publishing]
  url: "https://forge.example.com",

  // ── Footer copyright (kit-side; pinned year for SSR-safe footer) ──
  // `year` is a string the developer updates manually each January. Pinned
  // in config (not `new Date().getFullYear()`) because that would
  // hydration-mismatch on the New Year boundary in client components,
  // and static-export builds otherwise show the build year forever.
  // `company` is the marketing brand name used as the copyright-row
  // fallback when `legalEntity.companyName` still holds the obvious-
  // fake "REPLACE WITH" placeholder.
  legal: {
    company: "Forge",
    year: "2026",
  },

  // ── Legal entity ────────────────────────────────────────────────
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
      agentEmail: "REPLACE WITH DESIGNATED COPYRIGHT AGENT EMAIL",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map).
     *  doNotSell: render the "Do Not Sell or Share My Personal Info" link.
     *    Required when you sell or share PII for cross-context behavioural
     *    advertising. Many SaaS kits don't, so ships OFF.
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

  // ── Third-party services named in legal templates ──────────────
  // Surfaced in /cookie-policy. Replace with the actual vendors you
  // use (or your own service names) before publishing — shipping
  // the cookie policy with another company's vendor names is a
  // legal-liability risk. Set to empty strings to suppress the
  // vendor sentence entirely in /cookie-policy.
  thirdPartyServices: {
    payment: "REPLACE WITH YOUR PAYMENT PROVIDER",
    monitoring: "REPLACE WITH YOUR MONITORING PROVIDER",
  },

  metadata: {
    title: "Forge: Developer Platform",
    description: "APIs, SDKs, and developer tools that scale with your ambition.",
    keywords: ["devtools", "sdk", "api", "developer-platform", "saas", "nextjs"],
  },

  api: {
    // [CUSTOMISE: replace with your actual API base URL before publishing]
    baseUrl: "https://api.forge.example.com/v1",
    // [CUSTOMISE: replace with your actual docs URL before publishing]
    docsUrl: "https://docs.forge.example.com",
    sdkPackage: "@forge/sdk",
    cliCommand: "forge",
    pythonPackage: "forge",
    goPackage: "github.com/forge-dev/go-sdk/forge",
    rustCrate: "forge_sdk",
  },

  // [CUSTOMISE: replace all contact emails and phone before publishing]
  contact: {
    email: "hello@forge.example.com",
    sales: "sales@forge.example.com",
    privacy: "privacy@forge.example.com",
    legal: "legal@forge.example.com",
    security: "security@forge.example.com",
    status: "status@forge.example.com",
    careers: "jobs@forge.example.com",
    phone: "REPLACE WITH YOUR PHONE NUMBER",
  },

  // ── Cookie consent (ePrivacy / UK GDPR / DUAA 2025) ──
  // The kit ships no analytics by default, so the banner is OFF.
  // Flip `enabled: true` before you set NEXT_PUBLIC_GA_ID or wire any other
  // optional analytics / marketing scripts; AnalyticsScripts refuses to load
  // GA while this is false so developers cannot bypass consent by accident.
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

  social: {
    // [CUSTOMISE: replace with your actual social handles before publishing]
    twitter: "https://x.com/REPLACE_WITH_TWITTER_HANDLE",
    github: "https://github.com/REPLACE_WITH_GITHUB_ORG",
    linkedin: "https://linkedin.com/company/REPLACE_WITH_LINKEDIN_HANDLE",
    discord: "https://discord.gg/REPLACE_WITH_DISCORD_INVITE",
  },

  // ── Pricing CTA routes ──────────────────────────────────────────
  // Update these before publishing — developers wire each CTA to their
  // actual auth / contact flow. Defaults point to the dashboard demo.
  routes: {
    signUp: "/dashboard/",
    startTrial: "/dashboard/",
    contactSales: "/contact/",
  },
} as const;
