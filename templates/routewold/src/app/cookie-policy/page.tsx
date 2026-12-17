/* DEMO_CONTENT
 * Sample Cookie Policy. Categories MUST match the toggles in
 * src/components/ui/cookie-consent.tsx. Replace brand references via SITE.
 */
import type { Metadata } from "next";
import { Cookie, BarChart2, Settings, ToggleLeft, Megaphone } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `How ${SITE.name} uses cookies and similar technologies, the categories of cookies we set, and how to manage your preferences.`,
};

const LAST_UPDATED = "[REPLACE WITH DATE OF YOUR LAST POLICY REVIEW]";

const COOKIE_TYPES = [
  { icon: Cookie, name: "Essential cookies", required: true, description: "These cookies are necessary for the website to function. They enable core features like session management, authentication state, and security. You cannot opt out of essential cookies.", examples: ["session: keeps you logged in", "csrf_token: prevents cross-site request forgery", "theme: remembers your dark/light preference"] },
  { icon: Settings, name: "Functional cookies", required: false, description: "These cookies remember choices you make to give you a personalised experience.", examples: ["sidebar_collapsed: sidebar state", "onboarding_complete: tutorial progress"] },
  { icon: BarChart2, name: "Analytics cookies", required: false, description: "These cookies help us understand how visitors interact with our website. All data is anonymised and aggregated.", examples: ["analytics_session: anonymous session tracking", "analytics_pageview: page visit counter"] },
  { icon: Megaphone, name: "Marketing cookies", required: false, description: "These cookies measure the effectiveness of our marketing campaigns and may be set by third-party advertising partners.", examples: ["[CUSTOMISE: campaign attribution cookie]", "[CUSTOMISE: retargeting pixel]"] },
];

export default function CookiePolicyPage() {
  return (
    <SiteShell>
      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">Legal</p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-[var(--text-primary)] md:text-5xl">Cookie Policy</h1>
          <p className="text-sm text-[var(--text-secondary)]">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              This Cookie Policy explains how {SITE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) uses cookies and similar technologies when you visit our website or use our services. By continuing to use {SITE.name}, you agree to our use of essential cookies. For optional cookies, we ask for your consent.
            </p>
          </div>

          {COOKIE_TYPES.map((type) => (
            <div key={type.name} className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-subtle)]">
                    <type.icon className="h-[18px] w-[18px] text-[var(--accent-text)]" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">{type.name}</h2>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${type.required ? "bg-[var(--status-delivered-bg)] text-[var(--status-delivered-text)]" : "border border-[var(--border-default)] text-[var(--text-secondary)]"}`}>
                  {type.required ? "Always on" : "Optional"}
                </span>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{type.description}</p>
              <div className="rounded-md bg-[var(--bg-elevated)] p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Cookies used</p>
                <ul className="space-y-1.5">
                  {type.examples.map((ex) => (
                    <li key={ex} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]/60" aria-hidden="true" />
                      <code className="font-mono">{ex}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
            <div className="mb-3 flex items-center gap-3">
              <ToggleLeft className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Managing your preferences</h2>
            </div>
            <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              You can control optional cookies at any time from your browser settings or by clearing your cookies.
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              For questions, contact us at{" "}
              <a href={`mailto:${SITE.contact.privacy}`} className="text-[var(--accent-text)] underline underline-offset-2">{SITE.contact.privacy}</a>.
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
