/* DEMO_CONTENT
 * "Do Not Sell or Share My Personal Information" page — California
 * CCPA / CPRA, Colorado CPA, Connecticut CTDPA, and the rest of the
 * 20-state US privacy patchwork.
 *
 * This page is rendered for the developer regardless of the regions
 * toggle — but the FOOTER LINK only appears when
 * SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell
 * is true.
 *
 * Developer responsibilities:
 *   - Confirm with legal counsel that "Do Not Sell or Share" applies
 *     to your business model (selling/sharing PII for cross-context
 *     behavioural ads).
 *   - Replace the placeholder backend with a real opt-out flow.
 *     The form below just collects an email; YOUR backend has to
 *     actually honour the request within 15 business days under CPRA.
 *   - The kit already auto-rejects for visitors sending the GPC
 *     signal — you should still implement server-side opt-out for
 *     authenticated users.
 */
import type { Metadata } from "next";
import { ShieldOff, Globe, Mail } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/do-not-sell/" },
  title: "Do Not Sell or Share My Personal Information",
  description: `California CCPA/CPRA, Colorado, Connecticut, and 20-state Do-Not-Sell opt-out for ${SITE_CONFIG.name}. GPC auto-opt-out and manual request flow.`,
};

export default function DoNotSellPage() {
  return (
    <div className="flex min-h-screen flex-col bg-(--bg)">
      <Navbar />

      <main id="main-content" className="flex-1">
        <section className="relative px-6 pt-32 pb-12">
          <div className="mx-auto max-w-3xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--primary)">
              Privacy
            </p>
            <h1 className="mb-6 font-display text-4xl font-bold tracking-tight text-(--fg) md:text-5xl">
              Do Not Sell or Share My Personal Information
            </h1>
            <p className="text-base leading-relaxed text-(--muted-fg)">
              If you are a resident of California, Colorado, Connecticut, Texas, Virginia, or another US state with a comprehensive privacy law, you have the right to opt out of the sale or sharing of your personal information. This page lets you exercise that right.
            </p>
          </div>
        </section>

        <section className="relative px-6 pb-12">
          <div className="mx-auto max-w-3xl space-y-8">
            <div className="rounded-2xl border border-(--border) bg-(--card) p-6">
              <Globe className="mb-3 h-5 w-5 text-(--primary)" aria-hidden="true" />
              <h2 className="mb-2 font-semibold text-(--fg)">Automatic opt-out via Global Privacy Control</h2>
              <p className="text-sm leading-relaxed text-(--muted-fg)">
                {SITE_CONFIG.name} honours the <a href="https://globalprivacycontrol.org" rel="noopener noreferrer" target="_blank" className="underline hover:text-(--fg)">Global Privacy Control (GPC)</a> browser signal. If your browser sends GPC, we automatically opt you out of any sale or sharing of your personal information without further action, and you will not see our cookie banner.
              </p>
            </div>

            <div className="rounded-2xl border border-(--border) bg-(--card) p-6">
              <ShieldOff className="mb-3 h-5 w-5 text-(--primary)" aria-hidden="true" />
              <h2 className="mb-2 font-semibold text-(--fg)">Manual opt-out request</h2>
              <p className="mb-4 text-sm leading-relaxed text-(--muted-fg)">
                You can also opt out manually by emailing us. Under CPRA we must respond within 15 business days. Verifiable consumer requests may require us to confirm your identity before we action the request.
              </p>
              <a
                href={`mailto:${SITE_CONFIG.contact.privacy}?subject=Do%20Not%20Sell%20or%20Share%20Request`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-(--primary) px-5 text-sm font-medium text-(--primary-fg) transition-colors hover:bg-(--primary-hover)"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email {SITE_CONFIG.contact.privacy}
              </a>
            </div>

            {/* Footer-link target — buildLegalLinks() emits /do-not-sell/#sensitive
                when SITE_CONFIG.compliance.ccpa.sensitivePII is on. The id MUST
                live on the Sensitive PII section, not the manual-opt-out card. */}
            <div id="sensitive" className="rounded-2xl border border-(--border) bg-(--card) p-6">
              <h2 className="mb-3 font-semibold text-(--fg)">Limit Use of Sensitive Personal Information</h2>
              <p className="text-sm leading-relaxed text-(--muted-fg)">
                If we collect sensitive personal information (precise geolocation, racial or ethnic origin, religious or philosophical beliefs, union membership, the contents of your communications, genetic data, biometric or health data, sex life, sexual orientation, citizenship or immigration status, or financial account details), you may direct us to limit use of that information to what is necessary to provide the goods or services you requested. Email <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="underline hover:text-(--fg)">{SITE_CONFIG.contact.privacy}</a> to make the request.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
