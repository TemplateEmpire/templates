/* Server Component — renders static markup only; the scroll-triggered
   entrance animations are isolated inside <RevealOnScroll> (the only client
   boundary in this subtree), so this file does NOT need `'use client'`.
   Keeping it server-rendered means the section's JSX never reaches the
   client bundle / hydration.

   DEMO_CONTENT — Fictional partner / integration brands shown as monochrome
   SVG wordmarks. Shared pool (also used in hero trust bar +
   testimonials). Replace with your real integration catalogue + permission
   to display each logo before publishing. Wordmarks reference currentColor
   so a developer rebrand via tokens flows through automatically. */

import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';
import { RevealOnScroll } from '@/components/ui/reveal-on-scroll';

const LOGOS = [
  {
    name: 'Boreal',
    wordmark: (
      <>
        <path d="M8 23V9M8 9l10 14M18 23V9" fill="none" stroke="currentColor" opacity="0.32" />
        <text x="30" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="700" letterSpacing="0.3">
          Boreal
        </text>
      </>
    ),
  },
  {
    name: 'Helio',
    wordmark: (
      <>
        <circle cx="15" cy="16" r="7" opacity="0.22" />
        <circle cx="15" cy="16" r="3" opacity="0.42" />
        <text x="29" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontWeight="650">
          helio
        </text>
      </>
    ),
  },
  {
    name: 'Gravity',
    wordmark: (
      <>
        <path d="M8 24 18 7l10 17H8Z" opacity="0.22" />
        <text x="36" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="15" fontWeight="700">
          GRAVITY
        </text>
      </>
    ),
  },
  {
    name: 'Anvil',
    wordmark: (
      <>
        <path d="M8 9h22M13 9v14h12V9" fill="none" stroke="currentColor" opacity="0.28" />
        <text x="40" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="17" fontWeight="800">
          ANVIL
        </text>
      </>
    ),
  },
  {
    name: 'Beacon',
    wordmark: (
      <>
        <path d="M10 23V9M16 23V5M22 23V12" fill="none" stroke="currentColor" opacity="0.38" />
        <text x="35" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="760" letterSpacing="0.5">
          Beacon
        </text>
      </>
    ),
  },
  {
    name: 'Kestrel',
    wordmark: (
      <>
        <path d="M8 23 28 8M10 8l18 15" fill="none" stroke="currentColor" opacity="0.32" />
        <text x="39" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontStyle="italic" fontWeight="650">
          Kestrel
        </text>
      </>
    ),
  },
  {
    name: 'Pivot Labs',
    wordmark: (
      <>
        <path d="M8 23V9h10v6H8M22 23l6-14 6 14" fill="none" stroke="currentColor" opacity="0.32" />
        <text x="42" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="13" fontWeight="700" letterSpacing="0.4">
          PIVOT LABS
        </text>
      </>
    ),
  },
  {
    name: 'Verdaco',
    wordmark: (
      <>
        <path d="M8 23 14 11l4 8 6-12 4 16" fill="none" stroke="currentColor" opacity="0.38" />
        <text x="38" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontWeight="700" letterSpacing="0.3">
          Verdaco
        </text>
      </>
    ),
  },
] as const;

function LogoItem({ logo }: { logo: (typeof LOGOS)[number] }) {
  return (
    <div className="flex shrink-0 items-center text-foreground opacity-60 transition-opacity duration-300 hover:opacity-100">
      <svg
        viewBox="0 0 140 32"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-8 w-auto"
        role="img"
        aria-label={logo.name}
      >
        <title>{logo.name}</title>
        {logo.wordmark}
      </svg>
    </div>
  );
}

export function IntegrationLogos() {
  return (
    <section className="relative z-10" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-10">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Connects to your existing stack
          </h2>
          <p className="mt-3 text-muted-foreground">
            No rip-and-replace. {SITE_CONFIG.name} works with the tools you already use.
          </p>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={100}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14"
        >
          {LOGOS.map((logo) => (
            <LogoItem key={logo.name} logo={logo} />
          ))}
        </RevealOnScroll>

        <RevealOnScroll variant="fade-in" delayMs={500} className="mt-8">
          <p className="text-center text-sm text-muted-foreground">
            Plus 32+ more via REST API, {' '}
            <Link
              href="/integrations/"
              prefetch={false}
              className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
            >
              view all integrations
            </Link>
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
