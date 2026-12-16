/* DEMO_CONTENT
 * "Do Not Sell or Share My Personal Information" page — California
 * CCPA / CPRA, Colorado CPA, Connecticut CTDPA, and the rest of the
 * 20-state US privacy patchwork. Footer link only renders when
 * SITE.regions.us && SITE.compliance.ccpa.doNotSell.
 */
import type { Metadata } from "next";
import { ShieldOff, Globe, Mail } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Do Not Sell or Share My Personal Information",
  description: `California CCPA/CPRA, Colorado, Connecticut, and 20-state Do-Not-Sell opt-out for ${SITE.name}. GPC auto-opt-out and manual request flow.`,
};

export default function DoNotSellPage() {
  return (
    <SiteShell>
      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">Privacy</p>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-[var(--text-primary)] md:text-5xl">Do Not Sell or Share My Personal Information</h1>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            If you are a resident of California, Colorado, Connecticut, Texas, Virginia, or another US state with a comprehensive privacy law, you have the right to opt out of the sale or sharing of your personal information.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <Globe className="mb-3 h-5 w-5 text-[var(--brand-accent-text)]" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-[var(--text-primary)]">Automatic opt-out via Global Privacy Control</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {SITE.name} honours the <a href="https://globalprivacycontrol.org" rel="noopener noreferrer" target="_blank" className="underline hover:text-[var(--text-primary)]">Global Privacy Control (GPC)</a> browser signal. If your browser sends GPC, we automatically opt you out of any sale or sharing of your personal information without further action, and you will not see our cookie banner.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <ShieldOff className="mb-3 h-5 w-5 text-[var(--brand-accent-text)]" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-[var(--text-primary)]">Manual opt-out request</h2>
            <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              You can also opt out manually by emailing us. Under CPRA we must respond within 15 business days. Verifiable consumer requests may require us to confirm your identity before we action the request.
            </p>
            <a
              href={`mailto:${SITE.contact.privacy}?subject=Do%20Not%20Sell%20or%20Share%20Request`}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--brand-accent-solid)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email {SITE.contact.privacy}
            </a>
          </div>

          {/* Footer-link target — buildLegalLinks() emits /do-not-sell/#sensitive
              when SITE.compliance.ccpa.sensitivePII is on. */}
          <div id="sensitive" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="mb-3 font-semibold text-[var(--text-primary)]">Limit Use of Sensitive Personal Information</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              If we collect sensitive personal information (precise geolocation, racial or ethnic origin, religious or philosophical beliefs, union membership, the contents of your communications, genetic data, biometric or health data, sex life, sexual orientation, citizenship or immigration status, or financial account details), you may direct us to limit use of that information to what is necessary to provide the goods or services you requested. Email <a href={`mailto:${SITE.contact.privacy}`} className="underline hover:text-[var(--text-primary)]">{SITE.contact.privacy}</a> to make the request.
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
