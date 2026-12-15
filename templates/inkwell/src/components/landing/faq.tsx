/* DEMO_CONTENT — content lives in `src/lib/marketing-content.ts`.
 * Layout / JSX changes happen here by default and propagate to SaaS Starter–Marketplace
 * by file copy. Per-family FAQ items + section heading live in
 * `marketing-content.ts` per template. */
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  FAQ_HEADING,
  FAQ_ITEMS,
  FAQ_SUBTITLE,
  type FaqItem,
} from '@/lib/marketing-content';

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
        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.answer}
        </p>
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
  const visible = FAQ_ITEMS.filter(isFaqEnabled);
  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          {FAQ_HEADING}
        </h2>
        <p className="mt-2 mb-8 text-muted-foreground">
          {FAQ_SUBTITLE}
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
