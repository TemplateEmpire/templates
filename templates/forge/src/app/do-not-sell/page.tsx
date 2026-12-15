/* DEMO_CONTENT */
import { ShieldOff, Globe, Mail } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

export default function DoNotSellPage() {
  return (
    <main id="main-content" className="relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <SiteHeader />

      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Privacy</p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Do Not Sell or Share My Personal Information
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            If you are a resident of California, Colorado, Connecticut, Texas, Virginia, or another US state with a comprehensive privacy
            law, you have the right to opt out of the sale or sharing of your personal information. This page lets you exercise that right.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <Globe className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Automatic opt-out via Global Privacy Control</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {SITE_CONFIG.cookieConsent.enabled ? (
                <>
                  {SITE_CONFIG.name} honours the{" "}
                  <a
                    href="https://globalprivacycontrol.org"
                    rel="noopener noreferrer"
                    target="_blank"
                    className="underline hover:text-foreground"
                  >
                    Global Privacy Control (GPC)
                  </a>{" "}
                  browser signal. If your browser sends GPC, we automatically opt you out of non-essential cookies and any configured
                  sale/share processing without further action.
                </>
              ) : (
                <>
                  This site does not load optional analytics or marketing cookies. To enable a sale/share processing flow, configure your
                  consent layer and backend opt-out before turning on optional tracking. If you support{" "}
                  <a
                    href="https://globalprivacycontrol.org"
                    rel="noopener noreferrer"
                    target="_blank"
                    className="underline hover:text-foreground"
                  >
                    Global Privacy Control (GPC)
                  </a>
                  , wire the consent layer and backend opt-out flow before enabling optional tracking.
                </>
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <ShieldOff className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Manual opt-out request</h2>
            <p className="mb-4 text-sm text-muted-foreground leading-relaxed">
              You can also opt out manually by emailing us. Under CPRA we must respond within 15 business days. Verifiable consumer requests
              may require us to confirm your identity before we action the request.
            </p>
            <a
              href={`mailto:${SITE_CONFIG.contact.privacy}?subject=Do%20Not%20Sell%20or%20Share%20Request`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent)]/90"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email {SITE_CONFIG.contact.privacy}
            </a>
          </div>

          <div id="sensitive" className="scroll-mt-24 rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <h2 className="mb-3 font-semibold text-foreground">Limit Use of Sensitive Personal Information</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If we collect sensitive personal information (precise geolocation, racial or ethnic origin, religious or philosophical
              beliefs, union membership, the contents of your communications, genetic data, biometric or health data, sex life, sexual
              orientation, citizenship or immigration status, or financial account details), you may direct us to limit use of that
              information to what is necessary to provide the goods or services you requested. Email{" "}
              <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="underline hover:text-foreground">
                {SITE_CONFIG.contact.privacy}
              </a>{" "}
              to make the request.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
