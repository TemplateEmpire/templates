import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { FaqAccordion } from "@/components/ui/faq-accordion";
import { buildFaqJsonLd, type FaqItem } from "@/lib/faq";
import { SITE_CONFIG } from "@/config/site";

/*
 * Home FAQ — decision-zone objection handling, between Pricing and the final
 * CTA. This is a Server Component: it emits the FAQPage JSON-LD directly into
 * the SSR'd DOM (no client-side <script> warning) and renders the client
 * FaqAccordion for the interactive toggle. Schema and copy come from the same
 * FAQ_ITEMS array, so they can't drift. The section id="faq" is the anchor
 * target for the pricing rail's "Read the FAQ" link; scroll-mt clears the
 * fixed navbar.
 *
 * DEMO_CONTENT — answers describe THIS kit honestly (a frontend-only static
 * Next.js kit). They are accurate for the kit as shipped; review before
 * publishing if you change scope, licence, or supported stacks.
 */
const FAQ_ITEMS: ReadonlyArray<FaqItem> = [
  {
    q: "Is there a real backend, or is this a front-end kit?",
    a: `This is a front-end-only kit. ${SITE_CONFIG.name} is a statically exported Next.js project. Every page, dashboard and chart you see is built from local mock data, with no database, API routes or server actions behind it. You get the complete UI, the animations and the component architecture; you wire it to your own backend when you're ready.`,
  },
  {
    q: "What exactly is included?",
    a: "The full marketing site and an operator-style dashboard: hero, strategic pillars, the merged campaign showcase, the audience console, pricing, this FAQ, and the legal scaffold (privacy, terms, cookies, accessibility and region-conditional pages). You get every React component, the OKLCH design-token system, the Hanken Grotesk display-font wiring, the GSAP / Motion / Lenis animation utilities, and a single SITE_CONFIG file for one-file rebranding.",
  },
  {
    q: "How do I rebrand it, colours, fonts and copy?",
    a: "Brand identity lives in two places. Edit SITE_CONFIG (src/config/site.ts) for your name, navigation, social links and the registered-entity details in the footer. Edit the OKLCH tokens in globals.css to re-hue the accent, change one hue value and the whole coral ramp shifts with it. Swap the display font in src/app/layout.tsx, where it is loaded through next/font. Everything reads from tokens, so there are no hard-coded colours or fonts to chase down.",
  },
  {
    q: "Which stacks and frameworks does it support?",
    a: `This is a Next.js App Router project, configured for static export (output: 'export'). Deploy the generated out/ folder to any static host, or remove that one line from next.config.ts to run it on a Node server.`,
  },
  {
    q: "What's the licence, and can I use it commercially?",
    a: "Yes. The kit is open source under the MIT licence, so you can use it in your own products and in client projects, change it however you like, and ship as many sites as you need. Keep the licence notice with the source.",
  },
  {
    q: "The deliverability, attribution and uptime numbers, are those real?",
    a: "No, and we're explicit about it. Every metric, testimonial, company name, open-rate and revenue figure in the demo is fictional placeholder content, clearly marked in the code, included only to show how the UI handles real data. Deliverability tooling, A/B significance and uptime are presented as interface patterns, not as a service we operate. Before you publish, replace the demo content with your own substantiated figures, shipping invented metrics or certification claims is a real legal risk in most jurisdictions, and the kit is built to make that easy to do.",
  },
  {
    q: "Is it accessible?",
    a: "Yes, accessibility is a build gate, not an afterthought. The kit targets WCAG 2.2 AA, honours prefers-reduced-motion (every animation, the marquee and the campaign showcase all fall back to a static state), ships visible focus rings, semantic landmarks and a single skip link, and provides text or table alternatives for the charts and the moving trust row. It carries a dedicated, footer-linked accessibility page you can adapt to your own conformance statement.",
  },
  {
    q: "What support and updates do I get?",
    a: "You get the complete, documented source: a README, a COMPLIANCE.md explaining the legal scaffold, and inline comments on the demo content and animation patterns. Because it is a static front-end kit with no runtime service, there is nothing to keep online. The kit is provided as it is, without a support service.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="cv-auto scroll-mt-24 bg-(--bg)"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
    >
      {/* FAQPage structured data — static, kit-controlled JSON (no user input),
          server-rendered into the DOM from the same FAQ_ITEMS the accordion uses. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(FAQ_ITEMS)) }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mb-10">
          <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-(--primary)">
            Before you start
          </p>
          <h2
            id="faq-heading"
            className="font-display text-3xl font-extrabold tracking-tight text-(--fg) text-balance sm:text-4xl"
          >
            Questions, answered
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-(--muted-fg)">
            Everything a developer or designer needs to know before dropping{" "}
            {SITE_CONFIG.name} into a project.
          </p>
        </RevealOnScroll>

        {/* Accordion in a glassy card with a soft coral glow behind it (Aria
            Aria FAQ pattern, mapped to Ember tokens). */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -inset-y-6 -z-10 sm:-inset-6"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 60% 55% at 50% 45%, var(--glow-strong), transparent 70%)",
            }}
          />
          <div className="rounded-2xl border border-(--border) bg-(--card) px-6 card-shadow-premium">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="text-(--muted-fg)">Still have a question?</span>
          <Link
            href="/contact/"
            className="inline-flex items-center gap-1.5 font-medium text-(--primary) transition-all hover:gap-2.5"
          >
            Talk to our team
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/docs/"
            className="inline-flex items-center gap-1.5 font-medium text-(--muted-fg) transition-colors hover:text-(--fg)"
          >
            Read the docs
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
