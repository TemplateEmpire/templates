/* DEMO_CONTENT
 * ════════════════════════════════════════════════════════════════════
 *  SITE CONFIGURATION — CENTRAL BRANDING + COMPLIANCE CONFIG
 * ════════════════════════════════════════════════════════════════════
 *
 *  Start here when rebranding. This file covers metadata, emails,
 *  social links, legal entity details, and the UK / EU / US compliance
 *  scaffolding referenced throughout the kit.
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

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const SITE_CONFIG = {
  // ── Core identity ────────────────────────────────────────────────
  name:        "ShieldOps",
  tagline:     "Security operations at the speed of threat",
  // CUSTOMISE: description ships as the document <meta name="description"> via
  // src/app/layout.tsx, so it renders into Google snippet, Twitter Card,
  // LinkedIn share previews on every page. Keep it free of substantiable
  // metrics (customer counts, % uptime, $ recovered) unless you can defend
  // them under FTC §5 — the developer inherits the claim.
  description: "Enterprise security operations platform. Real-time threat detection, automated response, and compliance management in one platform.",
  domain:      "shieldops.example",
  url:         "https://shieldops.example",

  // ── Office / location ────────────────────────────────────────────
  contact: {
    location: "REPLACE WITH YOUR OFFICE LOCATION(S)",  // CUSTOMISE: your office location(s)
    phone:    "+1 (555) 010-1234",                // CUSTOMISE: your phone number (this default is in the NANPA 555-0100–0199 fictional-use range so an unedited build is obviously a placeholder)
    /** General-public contact email — rendered in the registered-entity footer block
     *  and used as the primary contact reference throughout marketing pages. */
    email:    "support@shieldops.example",             // CUSTOMISE: your primary contact email
  },

  // ── Contact emails ───────────────────────────────────────────────
  email: {
    legal:    "legal@shieldops.example",
    security: "security@shieldops.example",
    sales:    "sales@shieldops.example",
    dpo:      "dpo@shieldops.example",
    support:  "support@shieldops.example",
  },

  // ── Social links ─────────────────────────────────────────────────
  social: {
    twitter:  "#",  // CUSTOMISE: replace with your Twitter/X URL
    github:   "#",  // CUSTOMISE: replace with your GitHub URL
    linkedin: "#",  // CUSTOMISE: replace with your LinkedIn URL
  },

  // ── Legal entity ───────────────────────────────
  // Used by the footer registered-entity block and /privacy, /terms,
  // /cookie-policy. Defaults are deliberately obvious-fake so an
  // unedited build is visibly wrong rather than plausibly-real.
  legalEntity: {
    // The live demo shows an obviously made-up company instead of the placeholders.
    ...(IS_DEMO
      ? {
          companyName: "ShieldOps Demo Ltd",
          companyNumber: "00000000",
          placeOfRegistration: "Registered in England and Wales",
          registeredAddress: "Demo Address, Example Business Park, London, EX1 2MP",
          jurisdiction: "England and Wales",
        }
      : {
          companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
          companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
          /** UK Companies Act §82 — distinct from registeredAddress. e.g. "Registered in England and Wales". */
          placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
          registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
          /** Used in /terms governing-law clause. */
          jurisdiction: "REPLACE WITH YOUR JURISDICTION",
        }),
    /** Empty string hides the VAT line in the footer. */
    vatNumber: "",
    /** Regulated-profession only (lawyers, doctors, architects, financial advisors).
     *  Leave empty if not regulated; footer hides the regulator line. */
    regulator: "",
    regulatorNumber: "",
  },

  // ── Operational legal references (existing) ─────────────────────
  // Preserved for /privacy, /security, and /gdpr page references.
  legal: {
    /** Copyright year displayed in the footer. Update annually. */
    year:                "2026",
    /** EU entity for GDPR purposes; referenced from the GDPR page. */
    euEntity:            "ShieldOps EU Ltd, Ireland",
    /** Public list of sub-processors. */
    subprocessorsUrl:    "https://shieldops.example/sub-processors",
    /** Public privacy-policy changelog. */
    privacyChangelogUrl: "https://shieldops.example/privacy/changelog",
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
      agentEmail: "dmca@REPLACE-WITH-YOUR-DOMAIN.com",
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

  // ── Cookie consent (ePrivacy / UK GDPR / DUAA 2025) ──
  // The kit ships no analytics by default, so the banner is OFF.
  // Flip `enabled: true` once you wire actual analytics / marketing scripts.
  // Bump `version` to re-prompt all returning users on a policy change.
  // When `enabled: true`, the consent component honours the GPC (Global
  // Privacy Control) browser signal — visitors with GPC are auto-rejected
  // for non-essential cookies without seeing the banner (required by
  // California, Colorado, Connecticut). When `enabled: false`, neither
  // the banner NOR GPC handling apply — the kit ships no analytics in
  // that mode, so there's nothing non-essential to gate.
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
