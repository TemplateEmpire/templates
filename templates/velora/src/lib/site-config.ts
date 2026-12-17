/**
 * Site-wide configuration — the single source of truth for developer-facing branding
 * and the compliance scaffold (UK / EU / US).
 *
 * Developers customise their deployment by editing THIS file only. Legal pages,
 * layouts, emails, the cookie banner, and the GPC middleware all read from here.
 * Do not hardcode brand names, contact emails, company details, or legal copy
 * anywhere else in the template.
 *
 * See CUSTOMIZATION.md for the full rebrand checklist and
 * COMPLIANCE.md for what the scaffold covers.
 */

export const SITE_CONFIG = {
  theme: {
    accent: 'oklch(0.68 0.18 285)',
  },

  /** Product name shown in layouts, metadata, and browser tab titles.
   *  Per-family templates (Kiln, Nexus, Inkwell and others) override this. */
  productName: 'Velora',

  /** Brand shown in the site header, footer and app shell. */
  brandName: 'Velora',

  /** Short tagline shown under the product name on auth pages. Leave empty to hide. */
  productTagline: '',

  /** Company name used on legal pages (Privacy, Terms, Cookie Policy).
   *  Mirrors `legalEntity.companyName` for backwards compatibility with legacy
   *  templates that read this top-level field. New code should read
   *  `SITE_CONFIG.legalEntity.companyName` instead. */
  companyName: 'Your Company Ltd',

  /** Effective date shown on legal pages (ISO date string). */
  legalEffectiveDate: '2026-01-01',

  /** Developer-facing contact addresses. All legal + support emails should read from here. */
  contact: {
    support: 'support@example.com',
    privacy: 'privacy@example.com',
    legal: 'legal@example.com',
    security: 'security@example.com',
  },

  /** URLs shown in footer / emails / legal pages. */
  urls: {
    home: 'https://example.com',
    docs: '/docs',
    changelog: '/changelog',
    support: 'mailto:support@example.com',
  },

  // ─── Compliance scaffold (compliance scaffold) ───────────────────────
  // Every block below MUST be populated before public launch. The scaffold
  // pre-fills with the developer's legal-entity details once and the rest of the
  // template (footer, legal pages, audit-log, deletion flow) reads from here.

  /** Registered legal entity. Renders in the footer block on every public page,
   *  appears in transactional email footers, and is required for UK Companies
   *  Act §82, EU GDPR transparency, and US state consumer-rights notices. */
  legalEntity: {
    /** Registered legal name (NOT the brand). Footer + Privacy/Terms read this. */
    companyName: 'Your Company Ltd',
    /** Companies House / state-of-incorporation registration number. */
    companyNumber: '00000000',
    /** Where the company is registered (e.g. 'England and Wales', 'Delaware, USA'). */
    placeOfRegistration: 'England and Wales',
    /** Registered office address (multi-line OK; rendered as plain text in footer). */
    registeredAddress: '1 Example Street, London, EC1A 1AA, United Kingdom',
    /** Governing law jurisdiction for the Terms of Service. */
    jurisdiction: 'England and Wales',
    /** VAT registration number (optional; UK + EU sellers only). */
    vatNumber: '',
  },

  /** Region toggles. The footer, cookie banner, and legal pages render
   *  region-conditional content based on these. Set every region you SELL to
   *  (not just where the company is registered). */
  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  /** Compliance-runtime configuration. Audit log retention, soft-delete window,
   *  DSAR delivery method, and other operational knobs the scaffold needs. */
  compliance: {
    /** DMCA agent contact (US — 17 U.S.C. §512(c)). Required if `regions.us`. */
    dmca: {
      agentName: 'DMCA Agent',
      agentEmail: 'dmca@example.com',
      agentAddress: '1 Example Street, London, EC1A 1AA, United Kingdom',
    },

    /** California "Do Not Sell" / "Do Not Share" contact (CCPA / CPRA). */
    ccpa: {
      requestEmail: 'privacy@example.com',
      requestUrl: '/do-not-sell',
    },

    /** Modern Slavery Statement URL (UK Modern Slavery Act §54 — required for
     *  companies with turnover ≥ £36m, voluntary otherwise). Empty hides the link. */
    modernSlaveryStatementUrl: '',

    /** Soft-delete window in days. After this many days the hard-delete job runs.
     *  Set to 0 to hard-delete immediately (NOT recommended — developers lose
     *  chargeback recovery window and the user's right to recover their account). */
    deletionGraceDays: 30,

    /** Audit log retention. After this many days, audit_log rows are pruned by
     *  the cleanup job. Set to 0 to disable retention pruning (table grows forever
     *  — only do this if you have a separate archival pipeline). */
    auditLogRetentionDays: 365,

    /** DSAR delivery method.
     *  - 'inline-json': default scaffold behaviour. `/api/account/export`
     *    returns a JSON attachment directly to the authenticated user.
     *  - 'signed-url': developer extension point for object-storage delivery.
     *  - 'email-attachment': developer extension point for small emailed exports. */
    dsarDelivery: 'inline-json' as 'inline-json' | 'signed-url' | 'email-attachment',
  },

  // ─── Auth surface flags ──────────────────────────────────
  // E-commerce Velora ships every auth surface enabled (default).
  auth: {
    allowSelfRegistration: true,
    allowOAuth: true,
    allowMagicLink: true,
    allowEmailVerification: true,
  },

  // ─── Commerce surface flag ───────────────────────────────
  // E-commerce is e-commerce: product checkout is enabled, but the inherited
  // subscription billing/pricing surface is intentionally not shipped.
  commerce: {
    enabled: true,
    /**
     * E-commerce sells products via one-shot Stripe Checkout (mode='payment').
     * Subscription billing is the wrong primitive for an e-commerce store —
     * each purchase is independent and recurring revenue lives elsewhere
     * (e.g. a separate "membership" SKU, post-Phase-3.3).
     */
    mode: 'payment' as 'subscription' | 'payment' | 'marketplace' | 'both',
    /**
     * E-commerce pattern: guest checkout is mandatory. The customer enters
     * their email at the cart step; an account is optional and offered
     * post-purchase. The checkout endpoint reads `customerEmail` from the
     * request body when no session is present.
     */
    requireAccount: false,
  },

  /** Cookie consent banner copy + behaviour. The component reads these strings
   *  so developers can localise without editing the component file. */
  // ─── Real-time events surface ────────────────────────────
  // The SSE event-bus primitive (Phase 3.5) is a single-process, in-memory
  // pubsub. It backs `/api/events/*` routes. Developers running multi-instance
  // deployments must replace `src/lib/events/bus.ts` with a broker-backed
  // implementation (ioredis pubsub, NATS) — the publish/subscribe API is the
  // only contract downstream consumers couple to.
  events: {
    /** Require an authenticated session for the SSE endpoints? Default `true`.
     *  Flip to `false` only for non-sensitive demo channels. Per-route handlers
     *  may still impose finer-grained authorization on top of this flag. */
    requireAuth: true,
    /** Keep-alive ping interval in seconds. Default `30`. Lowering below 15
     *  wastes bandwidth; raising above 55 risks proxy idle-timeouts. */
    keepAliveSeconds: 30,
  },

  // --- API key surface ------------------------------------
  // Developers can rebrand API keys without touching auth or integration code.
  apiKeys: {
    prefix: 'app_live_',
    /** Prefixes accepted during auth for deployments upgrading existing keys. */
    acceptedLegacyPrefixes: ['sk_live_'],
    /** Maximum active API keys per user before old keys must be revoked. */
    maxActiveKeys: 5,
  },
  cookieConsent: {
    /** Banner title. */
    title: 'We value your privacy',
    /** Banner body. Keep it concise — full detail goes in /cookie-policy. */
    body: 'We use essential cookies to make this site work, and optional cookies for analytics and marketing. You can accept or reject the optional cookies below. Your choice will be remembered for 12 months.',
    /** Accept-all button label. */
    acceptLabel: 'Accept all',
    /** Reject-all button label. MUST be visually at parity with Accept (compliance scaffold #8). */
    rejectLabel: 'Reject all',
    /** Customise / settings button label. */
    customiseLabel: 'Customise',
    /** Link to the full cookie policy. */
    policyUrl: '/cookie-policy',
  },

  // ─── File uploads surface (Phase 3.6) ────────────────────
  // Backed by src/lib/uploads/{storage,validation}.ts and the routes under
  // /api/uploads. E-commerce product images, Project Management task attachments, Social / Community post
  // media, and CRM CRM document attachments compose against this primitive.
  uploads: {
    enabled: true,
    provider: 'local' as 'local' | 's3' | 'r2' | 'supabase',
    maxSizeBytes: 10 * 1024 * 1024,
    allowedMimeTypes: [
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
    ] as readonly string[] | '*',
  },

} as const;

export type SiteConfig = typeof SITE_CONFIG;
