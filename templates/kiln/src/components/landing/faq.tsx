/* DEMO_CONTENT */
/* Replace before shipping publicly. See CUSTOMIZATION.md section 6. */
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';

interface FaqItem {
  question: string;
  answer: string;
  /** Hide the FAQ row when the named surface flag is `false`. */
  requires?: 'oauth' | 'magicLink' | 'commerce';
}

const faqs: FaqItem[] = [
  {
    question: 'What auth methods are included?',
    answer:
      'Email/password, Google OAuth, GitHub OAuth, magic links, password reset, and email verification. All six are wired up and ready to configure.',
    requires: 'oauth',
  },
  {
    question: 'How does billing work?',
    answer:
      'Stripe Checkout handles payments, subscriptions, and webhooks. Plans are defined in a single config file. Upgrade, downgrade, and cancellation flows are pre-built.',
    requires: 'commerce',
  },
  {
    question: 'Can I use my own database?',
    answer:
      'The template is PostgreSQL-first and ships with Drizzle migrations for Postgres. Managed Postgres providers or the included Docker database work out of the box; other databases require schema and migration adaptation.',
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
      'Deploy anywhere that runs Node.js. The kit includes Docker support, health checks, environment validation, and production hardening notes.',
  },
];

function FaqRow({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border/50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between py-5 text-left"
        aria-expanded={open}
      >
        <span className="pr-4 text-sm font-medium text-foreground sm:text-base">
          {item.question}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          open ? 'max-h-40 pb-5' : 'max-h-0'
        }`}
      >
        <p className="text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
      </div>
    </div>
  );
}

function isFaqEnabled(item: FaqItem): boolean {
  if (item.requires === 'oauth' && !SITE_CONFIG.auth.allowOAuth) return false;
  if (item.requires === 'magicLink' && !SITE_CONFIG.auth.allowMagicLink) return false;
  if (item.requires === 'commerce' && !SITE_CONFIG.commerce.enabled) return false;
  return true;
}

export function Faq() {
  const visible = faqs.filter(isFaqEnabled);
  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          Frequently asked questions
        </h2>
        <p className="mt-2 mb-8 text-muted-foreground">
          Setup, billing, deployment, and support questions for the shipped starter.
        </p>
        <div>
          {visible.map((faq) => (
            <FaqRow key={faq.question} item={faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
