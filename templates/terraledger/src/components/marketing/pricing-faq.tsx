'use client';

/* DEMO_CONTENT — This file contains demonstration FAQ answers about trials, refunds,
   security posture, and stack support. Replace each answer with your own policy
   statements before publishing — these are illustrative copy only. */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/config/site';

const FAQS = [
  {
    q: 'Is there a free trial?',
    a: 'Yes, every plan includes a 14-day free trial. No credit card required to start. You get full access to all features on your chosen plan.',
  },
  {
    q: `What reporting frameworks does ${SITE_CONFIG.name} support?`,
    a: `${SITE_CONFIG.name} supports CSRD, GHG Protocol, TCFD, SBTi, CDP, and GRI out of the box. New frameworks are added each quarter in response to regulatory updates.`,
  },
  {
    q: 'Can I import historical emissions data?',
    a: 'Yes. You can import up to 5 years of historical emissions data via CSV upload or our REST API. Our onboarding team provides a standardised data mapping template to accelerate the process.',
  },
  {
    q: 'Do you offer implementation support?',
    a: 'Scale and Enterprise plans include a dedicated Customer Success Manager who guides your team through onboarding, data mapping, and your first board-ready report.',
  },
  {
    q: 'Is my data secure?',
    a: 'Security is built in from the architecture up, with controls mapped to SOC 2 workflows. All data is encrypted at rest (AES-256) and in transit (TLS 1.3), with sub-processor transparency and regular third-party penetration testing.',
  },
] as const;

export function PricingFAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto" style={{ marginTop: 'clamp(2.5rem, 5vh, 5rem)' }}>
      <h2 className="text-2xl font-bold text-center mb-8">Frequently asked questions</h2>
      <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
        {FAQS.map((faq, i) => {
          const panelId = `faq-panel-${i}`;
          const triggerId = `faq-trigger-${i}`;
          return (
            <div key={i} className="bg-card">
              <button
                id={triggerId}
                className="flex w-full items-center justify-between px-6 py-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                aria-controls={panelId}
              >
                <span className="font-medium text-foreground pr-4">{faq.q}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground transition-transform shrink-0',
                    open === i && 'rotate-180'
                  )}
                />
              </button>
              {open === i && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                >
                  <p className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
