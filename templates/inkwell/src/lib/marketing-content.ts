/** Marketing copy for the landing page and FAQ. Edit the text here; the components only lay it out. */

export type RequiresFlag = 'oauth' | 'magicLink' | 'commerce';

export interface CtaConfig {
  label: string;
  href: string;
  variant?: 'default' | 'glow' | 'outline' | 'ghost';
  requiresSelfRegistration?: boolean;
}

// --- Hero --------------------------------------------------------------------

export interface HeroBadge {
  icon: string;
  text: string;
}

export interface HeroTerminalLine {
  prefix: string;
  text: string;
  muted?: boolean;
  delay: number;
}

export const HERO_INTRO_PILL = 'Blog / CMS starter - CMS admin + reader shipped';
export const HERO_HEADLINE = 'Blog/CMS starter. Auth, compliance, and editorial workflows.';
export const HERO_PARAGRAPH =
  'Inkwell ships a content-site foundation with auth scaffolding, UK / EU / US compliance ' +
  'pages, dark mode, CMS admin workflows, public blog reader pages, ' +
  'Categories, Tags, media metadata, and the Inkwell editorial design tokens.';
export const HERO_TRUST_LINE = 'CMS starter - Next.js App Router - Deploy to Vercel in 60 s';

export const HERO_BADGES: HeroBadge[] = [
  { icon: 'OK', text: 'Auth + UK / EU / US compliance' },
  { icon: 'OK', text: 'Editorial typography (Lora)' },
  { icon: 'OK', text: 'CMS admin + public reader' },
  { icon: 'OK', text: 'Categories, Tags, media library' },
];

export const HERO_TERMINAL_LINES: HeroTerminalLine[] = [
  { prefix: '$', text: 'pnpm install', delay: 0 },
  { prefix: '', text: 'Installing dependencies...', muted: true, delay: 0.1 },
  { prefix: 'OK', text: 'Auth scaffolding', delay: 0.2 },
  { prefix: 'OK', text: 'Editorial typography (Lora)', delay: 0.3 },
  { prefix: 'OK', text: 'UK / EU / US compliance', delay: 0.4 },
  { prefix: 'OK', text: 'Security headers enforced', delay: 0.5 },
  { prefix: '', text: '', delay: 0.6 },
  { prefix: '$', text: 'pnpm dev', delay: 0.7 },
  { prefix: '', text: 'Ready on http://localhost:3000', muted: true, delay: 0.8 },
];

export const HERO_CTAS: CtaConfig[] = [
  { label: 'View Demo', href: '/login', variant: 'glow' },
  { label: 'API Documentation', href: '/api/docs', variant: 'outline' },
];

// --- Features ----------------------------------------------------------------

export interface FeatureCard {
  category: string;
  title: string;
  description: string;
  requires?: RequiresFlag;
}

export const FEATURES_HEADING = "What's shipped today";
export const FEATURES_SUBTITLE =
  'The foundation layer plus the core CMS workflow for a content site.';

export const FEATURE_CARDS: FeatureCard[] = [
  {
    category: 'Auth',
    title: 'Authentication scaffolding',
    description:
      'Email/password login, password reset, JWT + refresh, audit-logged failed logins. Auth-flag config (`SITE_CONFIG.auth.*`) lets you toggle OAuth, magic-link, and self-registration on/off per deployment.',
  },
  {
    category: 'Compliance',
    title: 'Compliance scaffolding',
    description:
      'UK / EU / US compliance wiring: privacy, terms, cookie-policy, accessibility, DMCA, do-not-sell pages; cookie-consent with GPC client + server; DSAR export endpoint; account-deletion with 30-day soft delete; signed webhook handler; audit_log table.',
  },
  {
    category: 'Theme',
    title: 'Inkwell design tokens',
    description:
      'Warm-sand accent, Lora display font wired through `--font-display`, dark + light theme via `data-theme` attribute, blocking theme script before paint, persisted preference. shadcn/ui primitives editable in `components/ui/`.',
  },
  {
    category: 'API',
    title: 'API foundation',
    description:
      'Next.js App Router routes, Zod validation at the boundary, correlation-ID middleware, rate limiting, security headers, structured Pino logging.',
  },
  {
    category: 'CMS',
    title: 'Editorial publishing workflow',
    description:
      'Posts CRUD with revisions, hierarchical Categories, flat Tags, public `/blog` listing, `/blog/[slug]` reader view, media metadata, safe markdown rendering, and content view tracking.',
  },
  {
    category: 'DX',
    title: 'Developer experience',
    description:
      'TypeScript strict, Drizzle ORM, Zod validation, conventional commits, docker-compose.demo.yml for one-command local dev, env validation on startup, ready-to-extend services layer.',
  },
];

// --- FAQ ---------------------------------------------------------------------

export interface FaqItem {
  question: string;
  answer: string;
  requires?: RequiresFlag;
}

export const FAQ_HEADING = 'Frequently asked questions';
export const FAQ_SUBTITLE = 'Everything you need to know before getting started.';

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is actually shipped in this kit today?',
    answer:
      'The base infrastructure for a content site: auth scaffolding (login, password reset, JWT + refresh), UK / EU / US compliance pages and wiring, the Inkwell theme tokens (warm-sand accent, Lora display font, dark + light mode), Drizzle + PostgreSQL setup, docker-compose demo environment, CMS admin, Posts CRUD, Categories & Tags, media metadata, public `/blog` listing, `/blog/[slug]` reader view, and content view tracking.',
  },
  {
    question: 'What auth flows are wired?',
    answer:
      'Email/password login, password reset via email, JWT access tokens with httpOnly refresh cookies, and audit-logged failed-login events. The base codebase also includes OAuth, magic-link, and self-registration routes - these are gated behind `SITE_CONFIG.auth.*` flags, so a content-site deployment can disable them per its publishing model.',
  },
  {
    question: 'What is the UK / EU / US compliance scaffold?',
    answer:
      'Pages and wiring for you to complete: legal pages (privacy, terms, cookie-policy, accessibility, DMCA, do-not-sell), cookie consent with Accept-all + Reject-all parity, GPC honoured client and server, DSAR export endpoint, account-deletion with 30-day soft delete, webhook signature verification, and an audit_log table from the initial migration. You fill `SITE_CONFIG.legalEntity / regions / compliance / cookieConsent` and run `pnpm build`.',
  },
  {
    question: 'Can I use my own database?',
    answer:
      'Yes. The template uses Drizzle ORM with PostgreSQL. Drizzle supports other databases like MySQL, so migrating is straightforward if needed.',
  },
  {
    question: 'What does it cost?',
    answer: 'Nothing. The full source code is free and open source under the MIT licence.',
  },
  {
    question: 'Do I get support?',
    answer:
      'There is no paid support. The repository includes guides for setup, customisation, and deployment.',
  },
  {
    question: 'Can I use this for client projects?',
    answer:
      'Yes. The MIT licence allows personal, client, and commercial projects. Keep the licence notice with the code.',
  },
  {
    question: 'What about deployment?',
    answer:
      'Deploy anywhere that runs Node.js. The kit includes a Dockerfile, a production Compose file, and a deployment guide.',
  },
];

// --- CTA banner --------------------------------------------------------------

export const CTA_BANNER_HEADING = 'Take a look at the CMS starter';
export const CTA_BANNER_PARAGRAPH =
  'Auth scaffolding, UK / EU / US compliance, CMS admin, public reader pages, ' +
  'theme tokens, and deployment scaffolding are in place.';

export const CTA_BANNER_BUTTONS: CtaConfig[] = [
  { label: 'View Demo', href: '/login' },
  { label: 'View Documentation', href: '/api/docs', variant: 'outline' },
  { label: 'Create Account', href: '/register', variant: 'ghost', requiresSelfRegistration: true },
];

// --- Testimonials ------------------------------------------------------------

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
}

export const TESTIMONIALS_HEADING = 'From the people building with it';

// Empty by default - this is a foundation kit, not a shipped product.
export const TESTIMONIALS: Testimonial[] = [];

// --- How it works ------------------------------------------------------------

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_HEADING = 'How it works';
export const HOW_IT_WORKS_SUBTITLE = 'Foundation kit. Three steps.';

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: '1',
    title: 'Foundation already wired',
    description:
      'Auth scaffolding, audit log, UK / EU / US compliance routes, security headers, and the design-system theme tokens are in place. Run pnpm install and pnpm dev to see it.',
  },
  {
    number: '2',
    title: 'Customise the surface',
    description:
      'Edit SITE_CONFIG, swap the brand tokens in globals.css, and tune the marketing copy in src/components/landing. Every block is cleanly separated.',
  },
  {
    number: '3',
    title: 'Extend the publishing model',
    description:
      'Add RSS, sitemap generation, moderation queues, or custom content types on top of the shipped CMS schema and auth + audit primitives.',
  },
];

// --- Stats bar ---------------------------------------------------------------

export interface StatsBarMetric {
  value: string;
  label: string;
}

export const STATS_BAR_METRICS: StatsBarMetric[] = [
  { value: 'TS', label: 'TypeScript strict' },
  { value: 'A11y', label: 'WCAG-aware UI primitives' },
  { value: 'GDPR', label: 'UK / EU / US compliance scaffold' },
  { value: 'Next 16', label: 'App Router - Server Components' },
];
