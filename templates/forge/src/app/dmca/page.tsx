/* DEMO_CONTENT */
import type { Metadata } from "next";
import { Copyright, Mail, AlertTriangle } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "DMCA Notice and Takedown",
  description: `Report copyright infringement on ${SITE_CONFIG.name}. Contact our designated DMCA copyright agent to submit a notice or counter-notice under 17 USC §512.`,
};

export default function DmcaPage() {
  const { agentName, agentEmail, agentAddress } = SITE_CONFIG.compliance.dmca;

  return (
    <main id="main-content" className="relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <SiteHeader />

      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Copyright</p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-5xl">DMCA Notice and Takedown</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            {SITE_CONFIG.name} respects the intellectual property of others and expects users to do the same. We comply with the Digital
            Millennium Copyright Act (DMCA, 17 USC §512). If you believe content on this site infringes your copyright, send a notice to our
            designated Copyright Agent below.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <Copyright className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-3 font-semibold text-foreground">Designated Copyright Agent</h2>
            <address className="not-italic text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">{agentName}</span>
              <br />
              {agentAddress}
              <br />
              <a href={`mailto:${agentEmail}`} className="underline hover:text-foreground">
                {agentEmail}
              </a>
            </address>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <h2 className="mb-3 font-semibold text-foreground">What to include in your notice</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground leading-relaxed">
              <li>A physical or electronic signature of the copyright owner or someone authorised to act on their behalf.</li>
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>Identification of the material claimed to be infringing, with enough detail for us to locate it (URL is best).</li>
              <li>Your contact information: address, phone, email.</li>
              <li>A statement that you have a good-faith belief the use is not authorised by the copyright owner, agent, or law.</li>
              <li>
                A statement, under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner
                or authorised to act on their behalf.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--status-warning)]/5 p-6">
            <AlertTriangle className="mb-3 h-5 w-5 text-[var(--status-warning)]" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Misrepresentation is actionable</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Knowingly material misrepresentation in a DMCA notice (or counter-notice) can subject you to liability for damages under 17
              USC §512(f). Consult an attorney if you are unsure.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-(--bg-surface) p-6">
            <Mail className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Counter-notice</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If your content was removed in error, you may file a counter-notice with the same agent. We will forward it to the original
              complainant; if they do not file suit within 10–14 business days, we will restore the content.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
