/**
 * Site-wide configuration — the single source of truth for developer-facing branding
 * and the compliance scaffold (UK / EU / US).
 *
 * Developers customise brand, contact, compliance, legal-entity, and operational
 * settings here. Layouts, emails, the cookie banner, and the GPC middleware all
 * read from this file. Product and legal body copy still live in the marked
 * DEMO_CONTENT files; see CUSTOMIZATION.md for the full checklist.
 *
 * See CUSTOMIZATION.md for the full rebrand checklist and COMPLIANCE.md for
 * the regulatory baseline this scaffold covers.
 */

export const SITE_CONFIG = {
  /** Product name shown in layouts, metadata, and browser tab titles. */
  productName: 'SaaS Starter',

  /** Placeholder brand shown in inherited marketing and app-shell chrome. */
  brandName: 'Your Brand',

  theme: {
    /** App accent can use modern CSS colour spaces because globals.css consumes it. */
    accent: 'oklch(0.72 0.16 40)',
    /** Email-safe accent for transactional email HTML.
     *  Use hex/rgb only; many email clients drop OKLCH/custom properties. */
    emailAccent: '#c2410c',
  },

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

  /** URLs shown in footer / emails / legal pages.
   *  Social URLs default blank so developers only publish accounts they own. */
  urls: {
    home: '/',
    docs: '/docs',
    support: 'mailto:support@example.com',
    github: '',
    x: '',
    linkedin: '',
  },

  // ─── Compliance scaffold ─────────────────────────────────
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
  // SaaS starter auth surface: every inherited auth flow ships enabled.
  // Developers may flip individual flags after purchase if they want a slimmer
  // auth UX.
  auth: {
    /** Public sign-up flow at `/register` and `POST /api/auth/register`. */
    allowSelfRegistration: true,
    /** Google + GitHub OAuth. */
    allowOAuth: true,
    /** Passwordless email-link auth at `/magic-link`. */
    allowMagicLink: true,
    /** Mandatory email verification + resend. */
    allowEmailVerification: true,
  },

  // ─── Commerce surface flag ───────────────────────────────
  // This template ships the Stripe subscription billing surface: pricing page,
  // /billing, webhook, checkout/portal/subscription/usage APIs.
  commerce: {
    /** Stripe billing surface enabled. */
    enabled: true,
    /** Subscription Stripe Checkout. */
    mode: 'subscription' as 'subscription' | 'payment',
    /** B2B SaaS checkout requires an authenticated session. */
    requireAccount: true,
  },

  apiKeys: {
    /** Prefix for generated bearer API keys. Developers can rebrand this safely. */
    prefix: 'app_live_',
    /** Prefixes accepted during auth for deployments upgrading existing keys. */
    acceptedLegacyPrefixes: ['sk_live_'],
  },

  /** Cookie consent banner copy + behaviour. The component reads these strings
   *  so developers can localise without editing the component file. */
  // ─── Real-time events surface ────────────────────────────
  // The SSE event-bus primitive is a single-process, in-memory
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

  cookieConsent: {
    /** Banner title. */
    title: 'We value your privacy',
    /** Banner body. Keep it concise — full detail goes in /cookie-policy. */
    body: 'We use essential cookies to make this site work, and optional cookies for analytics and marketing. You can accept or reject the optional cookies below. Your choice will be remembered for 12 months.',
    /** Accept-all button label. */
    acceptLabel: 'Accept all',
    /** Reject-all button label. MUST be visually at parity with Accept. */
    rejectLabel: 'Reject all',
    /** Customise / settings button label. */
    customiseLabel: 'Customise',
    /** Link to the full cookie policy. */
    policyUrl: '/cookie-policy',
  },

  // ─── File uploads surface ────────────────────────────────
  // Backed by src/lib/uploads/{storage,validation}.ts and the routes under
  // /api/uploads. Product images, task attachments, post media, and CRM
  // documents can compose against this primitive in downstream templates.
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
