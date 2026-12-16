/* DEMO_CONTENT
 * Accessibility statement template. Update LAST_REVIEWED on every audit;
 * replace KNOWN_LIMITATIONS with a real list. See COMPLIANCE.md.
 */
import type { Metadata } from "next";
import { ShieldCheck, Eye, Keyboard, Volume2, Mail } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accessibility",
  description: `Our commitment to digital accessibility. Standards we target, known limitations, and how to report issues with ${SITE.name}.`,
};

const LAST_REVIEWED = "[REPLACE WITH DATE OF YOUR LAST ACCESSIBILITY AUDIT]";
const WCAG_VERSION = "WCAG 2.2 Level AA (also satisfies the US WCAG 2.1 AA benchmark)";

const FEATURES = [
  { icon: Keyboard, title: "Full keyboard navigation", body: "Every interactive element is reachable via Tab and Shift+Tab. Visible focus indicators on all controls. Modals and command palettes trap focus while open." },
  { icon: Eye, title: "Reduced-motion support", body: "Setting `prefers-reduced-motion: reduce` in your OS suppresses every animation across the site, including marquees, smooth scroll, and any 3D / WebGL backgrounds." },
  { icon: Volume2, title: "Screen-reader semantics", body: "ARIA labels on icon-only buttons, `aria-current` on active navigation, `aria-expanded` on toggles, `aria-live` regions for dynamic toast and chat updates." },
  { icon: ShieldCheck, title: "WCAG 2.2 AA targeted", body: "Designed and tested against WCAG 2.2 AA, including the new 2.2 success criteria: SC 2.5.8 (Target Size 24×24 px), SC 2.4.11 (Focus Not Obscured), and SC 2.5.7 (Dragging Movements alternatives)." },
];

const KNOWN_LIMITATIONS: Array<{ title: string; body: string }> = [];

export default function AccessibilityPage() {
  return (
    <SiteShell>
      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">Accessibility</p>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-[var(--text-primary)] md:text-5xl">Accessibility statement</h1>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {SITE.name} is committed to making this site usable by everyone, regardless of ability or assistive technology.
          </p>
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            Standard targeted: <span className="font-medium text-[var(--text-primary)]">{WCAG_VERSION}</span> · Last reviewed: <span className="font-medium text-[var(--text-primary)]">{LAST_REVIEWED}</span>
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">What we&apos;ve built in</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <Icon className="mb-3 h-5 w-5 text-[var(--brand-accent-text)]" aria-hidden="true" />
                <h3 className="mb-2 font-semibold text-[var(--text-primary)]">{title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {KNOWN_LIMITATIONS.length > 0 && (
        <section className="relative px-6 pb-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Known limitations</h2>
            <ul className="space-y-4">
              {KNOWN_LIMITATIONS.map((item) => (
                <li key={item.title} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <h3 className="mb-2 font-semibold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="relative px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--brand-accent-solid)]/30 bg-[var(--bg-surface)] p-8 text-center">
          <Mail className="mx-auto mb-3 h-6 w-6 text-[var(--brand-accent-text)]" aria-hidden="true" />
          <h2 className="mb-2 text-xl font-semibold tracking-tight text-[var(--text-primary)]">Found a barrier?</h2>
          <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            If something blocks you from using {SITE.name}, email us and we will respond within 5 working days.
          </p>
          <a
            href={`mailto:${SITE.contact.email}?subject=Accessibility%20feedback`}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--brand-accent-solid)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-accent-hover)]"
          >
            {SITE.contact.email}
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
