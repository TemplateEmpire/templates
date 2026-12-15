/* DEMO_CONTENT */
/*
 * This file is the single source of truth for brand strings, contact details,
 * and legal-entity metadata referenced throughout the kit. Before launch,
 * developers MUST replace every field below with their own values.
 * See DEMO_CONTENT.md for the complete rebrand checklist.
 */

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const SITE_CONFIG = {
  name: "Aria",
  // Slug: short, lowercase, ASCII-only [a-z0-9-] identifier. Used wherever
  // the brand name needs to appear inside an identifier-like value:
  //   • API key prefixes (`tmpl_${slug}_…`)
  //   • Model IDs (`${slug}-pro`, `${slug}-mini`)
  //   • URL fragments and analytics keys
  // when rebranding, set this to a sanitised version of `name`. Don't
  // rely on `name.toLowerCase()`. It would break for multi-word, accented,
  // or non-ASCII names.
  slug: "aria",
  tagline: "The AI assistant that helps you write",
  url: "https://aria.example.invalid",

  // Legal entity: used by /privacy, /terms, /cookie-policy and the
  // footer registered-entity block (UK Companies
  // Act §82 / UK GDPR / EU GDPR).
  // replace every field with your real registered business
  // details. Defaults are deliberately obvious-fake so an unedited
  // build is visibly wrong rather than plausibly-but-incorrectly real
  // (cf. v1.2.19 review: "1 Market Street, San Francisco" leak).
  legalEntity: {
    // The live demo renders an obviously-fictional entity instead of the
    // developer placeholders. Both are safe for different reasons: a developer who
    // ships unedited gets "REPLACE WITH ...", which is visibly wrong, while
    // the demo shows a coherent footer without ever asserting a real company.
    // The company number is all zeroes, which no register issues.
    ...(IS_DEMO
      ? {
          companyName: "Aria Labs Ltd",
          companyNumber: "00000000",
          placeOfRegistration: "Registered in England and Wales",
          registeredAddress: "Demo Address, Example Business Park, London, EX1 2MP",
          jurisdiction: "England and Wales",
        }
      : {
          companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
          companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
          /** UK Companies Act §82. Distinct from registeredAddress. e.g. "Registered in England and Wales". */
          placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
          registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
          jurisdiction: "REPLACE WITH YOUR JURISDICTION",
        }),
    vatNumber: "", // empty string hides the VAT line in the footer
    /** Regulated-profession only (lawyers, doctors, architects, financial
     *  advisors). Leave empty if not regulated; footer hides the line. */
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
    /** US DMCA: Designated Agent contact (17 USC §512(c)(2)).
     *  Required ONLY if you publish user-uploaded content. The kit
     *  ships no UGC; defaults are placeholders so /dmca is structurally
     *  correct. Register your agent with the US Copyright Office before
     *  publishing user content. */
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "REPLACE WITH DESIGNATED COPYRIGHT AGENT EMAIL",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map).
     *  doNotSell:  render the "Do Not Sell or Share My Personal Info" link.
     *  sensitivePII:  render the "Limit the Use of My Sensitive PII" link. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    /** UK Modern Slavery Act 2015 §54: mandatory for £36M+ turnover.
     *  Provide a URL to the published statement, or leave empty to hide. */
    modernSlaveryStatementUrl: "",
  },

  // Metadata: used by the root layout <head> tags and OpenGraph/Twitter cards
  metadata: {
    title: "Aria: AI Writing Assistant",
    description:
      "The AI assistant that helps you write faster, think deeper, and ship smarter.",
  },

  // API / product URLs (reserved demo values; replace with your own)
  api: {
    baseUrl: "https://api.aria.example.invalid/v1",
    docsUrl: "https://docs.aria.example.invalid",
    sdkPackage: "@replace-with-your-scope/aria-sdk",
  },

  contact: {
    email: "hello@aria.example.invalid",
    sales: "sales@aria.example.invalid",
    privacy: "privacy@aria.example.invalid",
    legal: "legal@aria.example.invalid",
    security: "security@aria.example.invalid",
    status: "status@aria.example.invalid",
    careers: "jobs@aria.example.invalid",
    ethics: "ethics@aria.example.invalid",
    // Ofcom drama-clearance / fictional-use range (020 7946 0000–0999). It never
    // routes to a real subscriber. RFC-2606-equivalent for UK telephone
    // numbers. Developers replace with their actual number before launch.
    phone: "+44 20 7946 0137",
  },

  // Support response-time placeholders - used on /contact.
  // Replace with your real SLA before publishing.
  supportSla: {
    general: "Within 24 hours",
    sales: "Same business day",
    enterprise: "4 hour priority response",
  },

  // Office addresses: used on /contact.
  // Replace with your real offices (or remove the section entirely).
  // Defaults are deliberately obvious-fake so an unedited build is visibly
  // wrong rather than plausibly-but-incorrectly real.
  offices: [
    { city: "REPLACE WITH CITY 1", address: "REPLACE WITH STREET ADDRESS 1" },
    { city: "REPLACE WITH CITY 2", address: "REPLACE WITH STREET ADDRESS 2" },
  ],

  // Marketing claims used across landing-page copy. Centralised so a
  // developer can update once instead of grepping for the magic number.
  // every value here must be substantiable. Failing to update
  // these = false-advertising risk.
  marketing: {
    /** Headline "active teams" claim used in hero, CTA, statement, about, dashboard scripts. */
    activeTeamsCount: null as number | null,
    activeTeamsClaim: "modern",
    /**
     * Headline "N+ integrations" claim used in statement.tsx and product-proof.tsx.
     * MUST stay ≤ the actual entry count in src/app/integrations/page.tsx INTEGRATIONS
     * array (currently 20 demo rows). Changing this without updating both surfaces is
     * a marketing-vs-code drift; the previous "40+" claim was caught in v1.6.17
     * Phase 7 review (R-003 + R-004).
     */
    integrationsCount: 20,
  },

  // Trust signals and certification badges.
  // DEFAULTS are intentionally product-feature claims (true for any HTTPS-hosted
  // app), not specific compliance attestations. Swap in real cert names (SOC 2,
  // ISO 27001, HIPAA, etc.) ONLY once you hold the corresponding attestation.
  trustBadges: {
    login: ["256-bit SSL", "Encryption in transit", "Data residency options"] as readonly string[],
    security: ["Encryption in transit", "Encryption at rest", "Audit-ready logging", "Role-based access"] as readonly string[],
  },

  // Cookie-consent component flag (ePrivacy / UK GDPR / DUAA 2025).
  // The kit ships no analytics by default, so the banner is OFF.
  // Flip `enabled: true` once you wire actual analytics / marketing scripts.
  // Bump `version` to re-prompt all returning users on a policy change.
  // The component honours GPC and DNT browser privacy signals: visitors with
  // either enabled are auto-rejected for non-essential cookies without seeing
  // the banner (required by California, Colorado, Connecticut for GPC; DNT is
  // treated as the same conservative preference).
  cookieConsent: {
    enabled: false,
    version: 1,
  },

  social: {
    twitter: "https://example.invalid/social/x",
    twitterHandle: "@replace_with_handle",
    github: "https://example.invalid/social/github",
    linkedin: "https://example.invalid/social/linkedin",
    discord: "https://example.invalid/community/discord",
    youtube: "https://example.invalid/social/youtube",
  },
} as const;

/**
 * Format the active-teams headline metric (e.g. `"12,000+"`).
 *
 * Single source of truth: every site that quotes the metric should call
 * this helper rather than re-typing the formatted string. Developer changes
 * `marketing.activeTeamsCount` once and the displayed copy stays in sync.
 */
export function formatActiveTeamsClaim(): string {
  const count = SITE_CONFIG.marketing.activeTeamsCount;
  if (typeof count !== "number" || count <= 0) return SITE_CONFIG.marketing.activeTeamsClaim;
  return `${new Intl.NumberFormat("en-US").format(count)}+`;
}

export function isPlaceholderUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return true;
    return parsed.hostname === "example.invalid" || parsed.hostname.endsWith(".example.invalid");
  } catch {
    return true;
  }
}

export function getRenderableUrl(url: string | null | undefined): string | null {
  return url && !isPlaceholderUrl(url) ? url : null;
}
