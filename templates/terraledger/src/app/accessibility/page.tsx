/* DEMO_CONTENT
 * Accessibility statement template for organisations that need or choose to
 * publish one. The EU Accessibility Act (2025) covers many private-sector
 * services in the EU; the UK Web Accessibility Directive (2018) applies to
 * UK public sector bodies. Private-sector UK businesses are not legally
 * required to publish an accessibility statement, but doing so is good
 * practice and may be required by procurement or partnership terms. Developers
 * should confirm scope with their own legal counsel.
 *
 * Before publishing developers MUST:
 *   - Update LAST_REVIEWED to today's date
 *   - Replace KNOWN_LIMITATIONS with a real list (or remove the section
 *     if the kit has no known issues at the time of review)
 *   - Confirm WCAG_VERSION matches what the developer's published audit covers
 * See COMPLIANCE.md and docs/01_standards/03_compliance.md.
 */
import type { Metadata } from "next";
import { ShieldCheck, Eye, Keyboard, Volume2, Mail } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";
import { legalDate } from "@/lib/legal-date";

export const metadata: Metadata = {
  alternates: { canonical: '/accessibility/' },
  title: "Accessibility",
  description: `Our commitment to digital accessibility. Standards we target, known limitations, and how to report issues with ${SITE_CONFIG.name}.`,
};

// LAST_REVIEWED is derived at build time from the last commit that
// touched this file (via `git log -1`). If git history is unavailable
// (developer extracted the files into a fresh repo, or running outside a
// working tree) the helper falls back to the shipped baseline date.
// Either way, the date moves only when the prose itself moves, which
// kills the staleness drift hardcoded dates silently introduce.
const LAST_REVIEWED = legalDate("src/app/accessibility/page.tsx", "March 1, 2026");
// We target WCAG 2.2 AA (UK / EU baseline). The US Department of Justice
// adopted WCAG 2.1 AA as the technical standard for public-sector sites
// (effective 24 April 2026); WCAG 2.2 AA is a strict superset, so meeting
// 2.2 also satisfies the US benchmark and the US private-sector ADA Title
// III bar that courts have been applying.
const WCAG_VERSION = "WCAG 2.2 Level AA (also satisfies the US WCAG 2.1 AA benchmark)";

const FEATURES = [
  {
    icon: Keyboard,
    title: "Full keyboard navigation",
    body: "Every interactive element is reachable via Tab and Shift+Tab. Visible focus indicators on all controls. Modals and command palettes trap focus while open. Where arrow-key navigation is supported (menus, command palette, listboxes), it is documented in the relevant component.",
  },
  {
    icon: Eye,
    title: "Reduced-motion support",
    body: "Setting `prefers-reduced-motion: reduce` in your OS suppresses every animation across the site, including marquees, smooth scroll, and any 3D / WebGL backgrounds.",
  },
  {
    icon: Volume2,
    title: "Screen-reader semantics",
    body: "ARIA labels on icon-only buttons, `aria-current` on active navigation, `aria-expanded` on toggles, `aria-live` regions for dynamic toast and chat updates.",
  },
  {
    icon: ShieldCheck,
    title: "WCAG 2.2 AA targeted",
    body: "Designed and tested against WCAG 2.2 AA, including the new 2.2 success criteria: SC 2.5.8 (Target Size 24×24 px), SC 2.4.11 (Focus Not Obscured), and SC 2.5.7 (Dragging Movements alternatives).",
  },
];

// Replace with a real list of known limitations. Empty array = no known
// issues at time of review. Developers MUST keep this current — saying "fully
// compliant" while issues exist is a misleading-statement risk.
const KNOWN_LIMITATIONS: Array<{ title: string; body: string }> = [];

export default function AccessibilityPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Accessibility
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Accessibility statement
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            {SITE_CONFIG.name} is committed to making this site usable by everyone, regardless of ability or assistive technology. This page sets out how we approach accessibility, what is currently in place, and how to reach us if you encounter a barrier.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Standard targeted: <span className="font-medium text-foreground">{WCAG_VERSION}</span> · Last reviewed: <span className="font-medium text-foreground">{LAST_REVIEWED}</span>
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 font-display text-2xl font-normal tracking-tight">What we&apos;ve built in</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
                <Icon className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
                <h3 className="mb-2 font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {KNOWN_LIMITATIONS.length > 0 && (
        <section className="relative px-6 pb-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 font-display text-2xl font-normal tracking-tight">Known limitations</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              We are open about gaps. The following items are known to fall short of the targeted standard and are tracked for resolution.
            </p>
            <ul className="space-y-4">
              {KNOWN_LIMITATIONS.map((item) => (
                <li key={item.title} className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
                  <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="relative px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/30 bg-(--bg-surface) p-8 text-center">
          <Mail className="mx-auto mb-3 h-6 w-6 text-(--brand-accent)" aria-hidden="true" />
          <h2 className="mb-2 font-display text-xl font-normal tracking-tight">Found a barrier?</h2>
          <p className="mb-4 text-sm text-muted-foreground leading-relaxed">
            If something blocks you from using {SITE_CONFIG.name}, email us and we will respond within 5 working days. Where possible we will offer an alternative way to complete the task.
          </p>
          <a
            href={`mailto:${SITE_CONFIG.email.support}?subject=Accessibility%20feedback`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent)/90"
          >
            {SITE_CONFIG.email.support}
          </a>
        </div>
      </section>

      </main>
      <SiteFooter />
    </>
  );
}
