/*
 * FAQ data + schema helper — a plain (non-"use client") module so both Server
 * Components (which emit the FAQPage JSON-LD in the SSR'd <head>/DOM) and the
 * client FaqAccordion can import from one source. Keeping copy and schema in
 * the same array means they can never drift.
 */

export interface FaqItem {
  q: string;
  a: string;
}

/** Build FAQPage structured data from the same items the accordion renders. */
export function buildFaqJsonLd(items: ReadonlyArray<FaqItem>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

/* DEMO_CONTENT — pricing FAQ fixtures. British spelling. Replace with your own
 * billing/licence answers before publishing. */
export const PRICING_FAQS: ReadonlyArray<FaqItem> = [
  {
    q: "Can I switch plans?",
    a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing differences.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards (Visa, Mastercard, American Express), as well as bank transfers for annual plans.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes! All paid plans come with a 14-day free trial. No credit card required to start. You'll only be charged after your trial ends.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Absolutely. You can cancel your subscription at any time. Your account will remain active until the end of your billing period.",
  },
  {
    q: "Do you offer discounts for not-for-profits?",
    a: "Yes, we offer 50% off for eligible not-for-profit organisations. Contact our sales team with your not-for-profit credentials to apply.",
  },
  {
    q: "What happens after the trial?",
    a: "After your 14-day trial, you'll be prompted to enter payment information to continue. If you don't, your account will automatically move to the free Starter plan.",
  },
];
