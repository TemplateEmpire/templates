import type { Metadata } from "next";
import { Cookie, BarChart2, Settings, ToggleLeft, Globe } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `Learn how ${SITE_CONFIG.name} uses cookies and similar technologies to provide, improve, and protect our services.`,
};

const LAST_UPDATED = "March 24, 2026";

const COOKIE_TYPES = [
  {
    icon: Cookie,
    name: "Essential cookies",
    required: true,
    description:
      "These cookies are necessary for the website to function. They enable core features like session management, authentication state, and security. You cannot opt out of essential cookies.",
    examples: [
      "__Host-forge_session - keeps authenticated users signed in",
      "__Host-forge_csrf - supports request protection for form submissions",
      "theme - remembers the visitor's dark/light preference",
    ],
  },
  {
    icon: BarChart2,
    name: "Analytics cookies",
    required: false,
    description:
      "These cookies help us understand how visitors interact with our platform when optional analytics are enabled. Analytics events are retained for 13 months and aggregated for product reporting.",
    examples: ["forge_analytics_id - groups anonymous product analytics events", "forge_event_id - deduplicates page and dashboard events"],
  },
  {
    icon: Settings,
    name: "Preference cookies",
    required: false,
    description:
      "These cookies remember choices you make to give you a personalised experience. For example, your preferred sidebar layout, timezone, dashboard density, or notification settings.",
    examples: [
      "forge_theme - stores the selected theme preference",
      "forge_dashboard_density - stores compact or comfortable dashboard density",
      "forge_onboarding_state - stores dismissed onboarding steps",
    ],
  },
];

const INFO_SECTIONS = [
  {
    id: "what",
    icon: Globe,
    title: "What are cookies?",
    paragraphs: [
      "Cookies are small text files placed on your device when you visit a website. They help the site remember your preferences, keep you signed in, and understand how you interact with the service.",
      "Cookies may be set by the site you are visiting (first-party) or by third-party services that appear on the page.",
    ],
  },
  {
    id: "third-party",
    icon: Globe,
    title: "Third-party cookies",
    paragraphs: [
      // Vendor clauses are only emitted when the developer has filled them in.
      // Setting either `SITE_CONFIG.thirdPartyServices.{payment,monitoring}`
      // to an empty string suppresses that clause; setting both to empty
      // omits the vendor sentence entirely so the paragraph degrades to
      // the advertising-networks line.
      ...(() => {
        const { payment, monitoring } = SITE_CONFIG.thirdPartyServices;
        const clauses = [
          payment ? `${payment} for payment flows` : "",
          monitoring ? `${monitoring} for monitoring` : "",
        ].filter(Boolean);
        if (clauses.length === 0) return [];
        return [
          `${SITE_CONFIG.name} uses a limited number of third-party services that may set their own cookies: ${clauses.join(" and ")}. Each third party is bound by its own privacy policy.`,
        ];
      })(),
      "We do not allow advertising networks to set cookies on our domains.",
    ],
  },
  {
    id: "updates",
    icon: Globe,
    title: "Updates to this policy",
    paragraphs: [
      "We may update this Cookie Policy from time to time. When we make material changes, we will notify you via an in-app banner or email. The 'Last updated' date at the top of this page reflects the most recent revision.",
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs text-[var(--brand-accent)]">{"// legal"}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Cookie Policy</h1>
            <p className="mt-4 text-sm text-[var(--text-tertiary)]">Last updated: {LAST_UPDATED}</p>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              This policy explains how {SITE_CONFIG.name} uses cookies and similar technologies when you use our platform and website.
            </p>
          </div>
        </section>

        {/* Intro */}
        <section className="px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-6">
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                By continuing to use {SITE_CONFIG.name}, you agree to our use of essential cookies.{" "}
                {SITE_CONFIG.cookieConsent.enabled
                  ? "For optional cookies, we ask for your consent via the cookie banner on your first visit."
                  : "This site does not load optional analytics or marketing cookies while cookie consent is disabled."}
              </p>
            </div>
          </div>
        </section>

        {/* Cookie type cards */}
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-6">
            {COOKIE_TYPES.map((type) => (
              <div key={type.name} className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)]">
                      <type.icon className="h-4 w-4 text-[var(--brand-accent)]" />
                    </div>
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">{type.name}</h2>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      type.required
                        ? "bg-[var(--status-success)]/10 text-[var(--status-success)]"
                        : "border border-[var(--border-primary)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {type.required ? "Always on" : "Optional"}
                  </span>
                </div>
                <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{type.description}</p>
                <div className="rounded-xl bg-[var(--bg-deep)] p-4">
                  <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Cookies used
                  </p>
                  <ul className="space-y-1.5">
                    {type.examples.map((ex) => (
                      <li key={ex} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-accent)]/60" aria-hidden="true" />
                        <code className="font-mono">{ex}</code>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Info sections */}
        <section className="px-4 pb-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-12">
            {INFO_SECTIONS.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="mb-3 text-lg font-semibold text-[var(--text-primary)]">{section.title}</h2>
                <div className="space-y-3">
                  {section.paragraphs.map((para, j) => (
                    <p key={j} className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Managing preferences + contact */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-6">
              <div className="mb-3 flex items-center gap-3">
                <ToggleLeft className="h-5 w-5 text-[var(--brand-accent)]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Managing your preferences</h2>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                You can control optional cookies at any time from your browser settings or by clearing your cookies. Most browsers allow you
                to refuse cookies entirely. Note that disabling certain cookies may affect some features of the service.
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                For questions, contact us at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contact.privacy}`}
                  className="text-[var(--brand-accent)] underline decoration-[var(--brand-accent)]/40 underline-offset-2"
                >
                  {SITE_CONFIG.contact.privacy}
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
