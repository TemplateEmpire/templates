/* DEMO_CONTENT
 * Sample Cookie Policy content for demonstration purposes.
 * CONSULT YOUR LEGAL TEAM before publishing — review against your actual
 * cookie and tracking practices. Replace every brand reference via SITE_CONFIG.
 */
import type { Metadata } from "next";
import { Cookie, BarChart2, Settings, ToggleLeft, Megaphone } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `How ${SITE_CONFIG.name} uses cookies and similar technologies, the categories of cookies we set, and how to manage your preferences.`,
};

// Update on every policy revision. Defaults to an obvious-fake placeholder
// so an unedited build is visibly wrong rather than plausibly out of date.
const LAST_UPDATED = "12 January 2026";

// DEMO_CONTENT
// Categories MUST match the toggles in the cookie-consent banner
// (src/components/ui/cookie-consent.tsx — Essential / Functional /
// Analytics / Marketing). When you customise the banner toggles, mirror
// the change here so the policy and the consent UI describe the same
// cookies (otherwise an ICO/CNIL audit will flag the mismatch).
const COOKIE_TYPES = [
  {
    icon: Cookie,
    name: "Essential cookies",
    required: true,
    description: "These cookies are necessary for the website to function. They enable core features like session management, authentication state, and security. You cannot opt out of essential cookies.",
    examples: ["session: keeps you logged in", "csrf_token: prevents cross-site request forgery", "theme: remembers your dark/light preference"],
  },
  {
    icon: Settings,
    name: "Functional cookies",
    required: false,
    description: "These cookies remember choices you make to give you a personalised experience. For example, your preferred sidebar layout, language, or notification settings.",
    examples: ["sidebar_collapsed: sidebar state", "onboarding_complete: tutorial progress"],
  },
  {
    icon: BarChart2,
    name: "Analytics cookies",
    required: false,
    description: "These cookies help us understand how visitors interact with our website. All data is anonymised and aggregated. We use privacy-first, GDPR-compliant analytics.",
    examples: ["analytics_session: anonymous session tracking", "analytics_pageview: page visit counter"],
  },
  {
    icon: Megaphone,
    name: "Marketing cookies",
    required: false,
    description: "These cookies measure the effectiveness of our marketing campaigns and may be set by third-party advertising partners to build a profile of your interests. They are only set after you opt in via the cookie banner.",
    examples: ["Campaign attribution (utm_source, utm_campaign)", "Conversion / retargeting pixel"],
  },
];

export default function CookiePolicyPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Legal
          </p>
          <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Cookie Policy
          </h1>
          <p className="text-sm text-(--text-secondary)">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl space-y-6">

          <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6 animate-enter">
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              This Cookie Policy explains how {SITE_CONFIG.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) uses cookies and similar technologies when you visit our website or use our services. By continuing to use {SITE_CONFIG.name}, you agree to our use of essential cookies. For optional cookies, we ask for your consent.
            </p>
          </div>

          {COOKIE_TYPES.map((type, i) => (
            <div
              key={type.name}
              className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6 animate-enter"
              style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                    <type.icon className="h-[18px] w-[18px] text-(--brand-accent)" />
                  </div>
                  <h2 className="text-base font-semibold text-(--text-primary)">{type.name}</h2>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${type.required ? "bg-[var(--severity-success)]/10 text-[var(--severity-success)]" : "border border-white/15 text-(--text-secondary)"}`}>
                  {type.required ? "Always on" : "Optional"}
                </span>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-(--text-secondary)">{type.description}</p>
              <div className="rounded-xl bg-(--bg-deep) p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">Cookies used</p>
                <ul className="space-y-1.5">
                  {type.examples.map((ex) => (
                    <li key={ex} className="flex items-start gap-2 text-xs text-(--text-secondary)">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--brand-accent)/60" aria-hidden="true" />
                      <code className="font-mono">{ex}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
            <div className="mb-3 flex items-center gap-3">
              <ToggleLeft className="h-5 w-5 text-(--brand-accent)" />
              <h2 className="text-base font-semibold text-(--text-primary)">Managing your preferences</h2>
            </div>
            <p className="mb-3 text-sm leading-relaxed text-(--text-secondary)">
              You can control optional cookies at any time from your browser settings or by clearing your cookies. Most browsers allow you to refuse cookies entirely. Note that disabling certain cookies may affect some features of the service.
            </p>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              For questions, contact us at{" "}
              <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.privacy}</a>.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
