/* DEMO_CONTENT */
/*
 * This page contains sample cookie-policy boilerplate for demonstration only.
 * CONSULT YOUR LEGAL TEAM before publishing. Review against your actual
 * cookie and tracking practices. Replace every brand reference via SITE_CONFIG.
 */
import type { Metadata } from "next";
import { Cookie, BarChart2, Settings, ToggleLeft } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `How ${SITE_CONFIG.name} uses cookies and similar technologies, the categories of cookies we set, and how to manage your preferences.`,
};

const LAST_UPDATED = "January 15, 2025";

const COOKIE_TYPES = [
  {
    icon: Cookie,
    name: "Essential cookies",
    required: true,
    description: "These cookies are necessary for the site to function - managing sign-in state, CSRF protection, and basic security. They cannot be disabled without breaking core functionality.",
    examples: ["theme - remembers your dark/light preference"],
  },
  {
    icon: BarChart2,
    name: "Analytics cookies",
    required: false,
    description: "Help us understand how visitors use the site so we can prioritise improvements. We use privacy-preserving analytics that do not track you across other sites.",
    examples: ["_ga - Google Analytics session ID (only set if you opt in)"],
  },
  {
    icon: Settings,
    name: "Preference cookies",
    required: false,
    description: "Remember UI choices like sidebar state, language, and locale. We store most of these in localStorage rather than cookies; the rest expire after 30 days.",
    examples: ["sidebar_collapsed - sidebar state", "preferred_locale - language choice"],
  },
];

export default function CookiePolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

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

          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 animate-enter">
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              This Cookie Policy explains how {SITE_CONFIG.legalEntity.companyName} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) uses cookies and similar technologies when you visit our website or use our services. By continuing to use {SITE_CONFIG.name}, you agree to our use of essential cookies. For optional cookies, we ask for your consent.
            </p>
          </div>

          {COOKIE_TYPES.map((type, i) => (
            <div
              key={type.name}
              className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 animate-enter"
              style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                    <type.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                  </div>
                  <h2 className="text-base font-semibold text-(--text-primary)">{type.name}</h2>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${type.required ? "bg-severity-success/10 text-severity-success" : "border border-(--glass-15) text-(--text-secondary)"}`}>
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

          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
            <div className="mb-3 flex items-center gap-3">
              <ToggleLeft className="h-5 w-5 text-(--brand-accent-text)" />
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

      </main>
      <Footer />
    </>
  );
}
