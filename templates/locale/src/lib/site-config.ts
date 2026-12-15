/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, and compliance
 * scaffolding referenced throughout the kit.
 *
 * IMPORTANT for developers: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 */

export const SITE_CONFIG = {
  name: "Locale",
  tagline: "Every stay, seamlessly managed.",
  url: "https://locale.example",

  // ── Footer copyright (kit-side; pinned year for SSR-safe footer) ──
  // `year` is a string the developer updates manually each January. Pinned
  // in config (not `new Date().getFullYear()`) because that would
  // hydration-mismatch on the New Year boundary in client components.
  legal: {
    company: "Locale Ltd",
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
     *  Hospitality / property-management businesses are typically NOT regulated
     *  in this sense — leave empty. Developers operating travel agencies in
     *  jurisdictions with mandatory licensing (ABTA, ATOL, etc.) may want to
     *  list their licence here. */
    regulator: "",
    regulatorNumber: "",
  },

  // ── Regions you operate in ──────────────────────────────────────
  // Drives conditional rendering of region-specific footer links and
  // compliance components. Developer should switch off any region they
  // don't actually serve to avoid showing irrelevant disclosures.
  //
  // uk  — UK GDPR / UK DPA 2018 / DUAA 2025 / Companies Act §82
  // eu  — EU GDPR / ePrivacy Directive
  // us  — CCPA/CPRA (CA), CPA (CO), CTDPA (CT), VCDPA (VA), TDPSA (TX),
  //        OCPA (OR), MCDPA (MT), NHPA (NH), ICDPA (IA), DPDPA (DE) + more
  // ca  — PIPEDA / Quebec Law 25 (Bill 64) / CASL
  // au  — Privacy Act 1988 / Australian Privacy Principles (APPs)
  regions: {
    uk: true,
    eu: true,
    us: true,
    /** Canada: PIPEDA + Quebec Law 25. Set true for Canadian audiences. */
    ca: false,
    /** Australia: Privacy Act 1988 / APPs. Set true for Australian audiences. */
    au: false,
  },

  // ── Compliance scaffolding details ─────────────────────────────
  compliance: {
    /** US DMCA — Designated Agent contact (17 USC §512(c)(2)).
     *  Required ONLY if you publish user-uploaded content. Property-
     *  management kits often display guest reviews and host-uploaded
     *  photos that may attract DMCA takedown requests; defaults are
     *  placeholders so /dmca is structurally correct from day one.
     *  Register your agent with the US Copyright Office before publishing. */
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@locale.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** US state-privacy footer-link toggles (CCPA / CPRA / 20-state map).
     *  doNotSell: render the "Do Not Sell or Share My Personal Info" link.
     *    Required when you sell or share PII for cross-context behavioural
     *    advertising. Most property-management workflows don't, so ships OFF.
     *  sensitivePII: render the "Limit the Use of My Sensitive PII" link.
     *    Required only if you collect precise geolocation, race, health,
     *    biometric, sexual-orientation, immigration-status, or similar.
     *    Note: guest passport / nationality data may qualify — review
     *    with counsel before flipping. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    /** UK Modern Slavery Act 2015 §54 — mandatory for £36M+ turnover.
     *  Provide a URL to the published statement, or leave empty to hide. */
    modernSlaveryStatementUrl: "",
  },

  metadata: {
    title: "Locale: Every stay, seamlessly managed.",
    description:
      "Multi-property management, channel sync, and revenue analytics for short-stay hosts and hospitality teams. Manage Airbnb, Booking.com, and direct bookings from one inbox.",
    keywords: [
      "property management",
      "vacation rental software",
      "channel manager",
      "short-stay management",
      "hospitality saas",
      "airbnb management",
      "booking.com sync",
      "nextjs",
    ],
  },

  api: {
    baseUrl: "https://api.locale.example/v1",
    docsUrl: "https://docs.locale.example",
    sdkPackage: "@locale/sdk",
  },

  contact: {
    email: "hello@locale.example",
    sales: "sales@locale.example",
    privacy: "privacy@locale.example",
    legal: "legal@locale.example",
    security: "security@locale.example",
    status: "status@locale.example",
    careers: "jobs@locale.example",
    /** Optional. When set, rendered in the footer registered-entity block.
     *  Useful for regulated industries (legal, medical, financial) where a
     *  published telephone number is required. Leave empty to hide. */
    phone: "" as string,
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

  social: {
    twitter: "https://twitter.com/localeapp",
    github: "https://github.com/localeapp",
    linkedin: "https://linkedin.com/company/localeapp",
    discord: "https://discord.gg/localeapp",
  },
} as const;

// ── Top navigation ──────────────────────────────────────────────
// Single source of truth for the primary nav. Kept here (rather than
// inline in navbar.tsx) so developers updating site copy have one file
// to edit. Order matters — first link is leftmost.
export const NAV_LINKS = [
  { href: "/features/", label: "Features" },
  { href: "/integrations/", label: "Integrations" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
] as const;

export function isPlaceholderUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;
    const path = parsed.pathname.toLowerCase();
    return (
      hostname === "example.invalid" ||
      hostname.endsWith(".example.invalid") ||
      hostname === "locale.example" ||
      path.includes("localeapp")
    );
  } catch {
    return false;
  }
}

export function getRenderableUrl(url: string | null | undefined): string | null {
  return url && !isPlaceholderUrl(url) ? url : null;
}
