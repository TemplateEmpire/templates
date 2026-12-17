/* DEMO_CONTENT
 * DMCA notice page — designates the Copyright Agent under
 * 17 USC §512(c)(2). Required to qualify for the DMCA safe-harbour
 * if your site hosts user-uploaded content.
 *
 * Developer responsibilities:
 *   - The kit ships no UGC by default. If you DO add user content,
 *     register a Copyright Agent at https://www.copyright.gov/dmca-directory/
 *     and replace the SITE_CONFIG.compliance.dmca placeholders.
 *   - Footer link auto-renders once agentName is set to a non-placeholder.
 */
import type { Metadata } from "next";
import { Copyright, Mail, AlertTriangle } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "DMCA / Copyright",
  description: `${SITE_CONFIG.name}'s DMCA notice and counter-notice procedure (17 USC §512), Designated Copyright Agent contact, and §512(f) misrepresentation warning.`,
};

export default function DmcaPage() {
  const { agentName, agentEmail, agentAddress } = SITE_CONFIG.compliance.dmca;
  const isUnconfigured = agentName.startsWith("REPLACE");

  if (isUnconfigured) {
    return (
      <SiteShell>
        <section className="relative px-6 pt-32 pb-24">
          <div className="mx-auto max-w-3xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-violet)">
              Configuration required
            </p>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-(--text-primary) md:text-5xl">
              DMCA Notice and Takedown
            </h1>
            <div className="rounded-2xl border border-severity-warning/30 bg-severity-warning/5 p-6">
              <AlertTriangle
                className="mb-3 h-5 w-5 text-severity-warning"
                aria-hidden="true"
              />
              <h2 className="mb-2 font-semibold text-(--text-primary)">
                Designated Copyright Agent not configured
              </h2>
              <p className="text-sm leading-relaxed text-(--text-secondary)">
                This page is a scaffold for the DMCA safe-harbour notice required
                under 17 USC §512(c). Before serving this site in the US with
                user-generated content, register a Designated Copyright Agent at{" "}
                <a
                  href="https://www.copyright.gov/dmca-directory/"
                  className="underline hover:text-(--text-primary)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  copyright.gov/dmca-directory
                </a>{" "}
                and fill in <code>SITE_CONFIG.compliance.dmca</code> in{" "}
                <code>src/lib/site.ts</code>. Once configured, this page will
                render the full notice-and-takedown procedure and the footer
                DMCA link will appear automatically.
              </p>
            </div>
          </div>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-violet)">Copyright</p>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-(--text-primary) md:text-5xl">
            DMCA Notice and Takedown
          </h1>
          <p className="text-base leading-relaxed text-(--text-secondary)">
            {SITE_CONFIG.name} respects the intellectual property of others and expects users to do the same. We comply with the Digital Millennium Copyright Act (DMCA, 17 USC §512). If you believe content on this site infringes your copyright, send a notice to our designated Copyright Agent below.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-(--border-default) bg-(--bg-elevated) p-6">
            <Copyright className="mb-3 h-5 w-5 text-(--brand-violet)" aria-hidden="true" />
            <h2 className="mb-3 font-semibold text-(--text-primary)">Designated Copyright Agent</h2>
            <address className="not-italic text-sm leading-relaxed text-(--text-secondary)">
              <span className="font-medium text-(--text-primary)">{agentName}</span>
              <br />
              {agentAddress}
              <br />
              <a href={`mailto:${agentEmail}`} className="underline hover:text-(--text-primary)">{agentEmail}</a>
            </address>
          </div>

          <div className="rounded-2xl border border-(--border-default) bg-(--bg-elevated) p-6">
            <h2 className="mb-3 font-semibold text-(--text-primary)">What to include in your notice</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-(--text-secondary)">
              <li>A physical or electronic signature of the copyright owner or someone authorised to act on their behalf.</li>
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>Identification of the material claimed to be infringing, with enough detail for us to locate it (URL is best).</li>
              <li>Your contact information: address, phone and email.</li>
              <li>A statement that you have a good-faith belief the use is not authorised by the copyright owner, agent, or law.</li>
              <li>A statement, under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or authorised to act on their behalf.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-severity-warning/30 bg-severity-warning/5 p-6">
            <AlertTriangle className="mb-3 h-5 w-5 text-severity-warning" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-(--text-primary)">Misrepresentation is actionable</h2>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              Knowingly material misrepresentation in a DMCA notice (or counter-notice) can subject you to liability for damages under 17 USC §512(f). Consult an attorney if you are unsure.
            </p>
          </div>

          <div className="rounded-2xl border border-(--border-default) bg-(--bg-elevated) p-6">
            <Mail className="mb-3 h-5 w-5 text-(--brand-violet)" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-(--text-primary)">Counter-notice</h2>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              If your content was removed in error, you may file a counter-notice with the same agent. We will forward it to the original complainant; if they do not file suit within 10–14 business days, we will restore the content.
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
