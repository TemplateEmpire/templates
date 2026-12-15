/* DEMO_CONTENT */
/* Replace before shipping publicly. See CUSTOMIZATION.md section 6. */
'use client';

import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '@/lib/site-config';

interface FeatureItem {
  category: string;
  title: string;
  description: string;
  className: string;
  /** Hide the card when the named surface flag is `false`. */
  requires?: 'oauth' | 'magicLink' | 'commerce';
}

const features: FeatureItem[] = [
  {
    category: 'Backend proof',
    title: 'A working SaaS, not a static shell',
    description:
      'Seeded PostgreSQL data powers the dashboard, analytics, billing, audit log, API keys, and notifications from the first run.',
    className: 'lg:col-span-2 lg:row-span-2 lg:p-8',
  },
  {
    category: 'Auth',
    title: 'Six auth flows',
    description:
      'Email/password, magic links, password reset, verification, Google OAuth, and GitHub OAuth.',
    className: '',
    requires: 'oauth',
  },
  {
    category: 'Payments',
    title: 'Stripe lifecycle',
    description:
      'Checkout, portal, subscriptions, invoices, usage limits, and signed webhook handling.',
    className: '',
    requires: 'commerce',
  },
  {
    category: 'API',
    title: 'Developer surface',
    description:
      'OpenAPI spec, key generation, revocation, user webhook configuration with test delivery, and status checks.',
    className: 'lg:col-span-2',
  },
  {
    category: 'Security',
    title: 'Security defaults',
    description:
      'RBAC, session rotation, CSRF protection, rate limiting, security headers, and Zod validation.',
    className: '',
  },
  {
    category: 'DX',
    title: 'Production-ready DX',
    description:
      'Strict TypeScript, Drizzle ORM, Docker demo mode, install docs, customization guide, and release checks.',
    className: '',
  },
];

function isFeatureEnabled(f: FeatureItem): boolean {
  if (f.requires === 'oauth' && !SITE_CONFIG.auth.allowOAuth) return false;
  if (f.requires === 'magicLink' && !SITE_CONFIG.auth.allowMagicLink) return false;
  if (f.requires === 'commerce' && !SITE_CONFIG.commerce.enabled) return false;
  return true;
}

export function Features() {
  const visible = features.filter(isFeatureEnabled);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { rootMargin: '-60px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          What&rsquo;s inside
        </h2>
        <p className="mt-2 text-muted-foreground">
          Production patterns, not boilerplate.
        </p>

        <div
          ref={ref}
          className="animate-on-scroll mt-10 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((f) => (
            <div
              key={f.title}
              className={`group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-border ${f.className}`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {f.category}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-foreground">
                {f.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
