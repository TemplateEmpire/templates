/* DEMO_CONTENT
 * DMCA notice page — designates the Copyright Agent under
 * 17 USC §512(c)(2). Required to qualify for the DMCA safe-harbour
 * if your site hosts user-uploaded content.
 *
 * Developer responsibilities:
 *   - The kit ships no UGC by default. If you DO add user content
 *     (comments, uploads, profile bios, etc.), you must:
 *     1. Designate a Copyright Agent with the US Copyright Office at
 *        https://www.copyright.gov/dmca-directory/ (annual renewal,
 *        US$6 fee).
 *     2. Replace the SITE_CONFIG.compliance.dmca placeholders with the
 *        real agent name + email + mailing address.
 *     3. Toggle the footer link on (the link only renders when the
 *        agent name is set to a non-placeholder value).
 *   - Kits that ship NO user content can leave this page in place as
 *     a structural placeholder, or remove it entirely.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Copyright, Mail, AlertTriangle } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "DMCA / Copyright",
  description: `${SITE_CONFIG.name}'s DMCA notice and counter-notice procedure (17 USC §512), Designated Copyright Agent contact, and §512(f) misrepresentation warning.`,
};

export default function DmcaPage() {
  const { agentName, agentEmail, agentAddress } = SITE_CONFIG.compliance.dmca;

  // If the developer has not designated a Copyright Agent (SITE_CONFIG defaults
  // still set to "REPLACE WITH ..."), the page would publish a non-compliant
  // notice — the footer link already hides itself in that state. Mirror that
  // here by 404'ing so an unedited build can't accidentally ship a placeholder
  // §512 designation. ALL THREE fields must be customised — a developer who
  // fills the name but forgets the email or address would still publish
  // placeholder contact details, which is exactly the failure mode the
  // gate is meant to prevent.
  const isPlaceholder = (v: string) =>
    v.startsWith("REPLACE") || v.includes("REPLACE-WITH-YOUR-DOMAIN");
  if (isPlaceholder(agentName) || isPlaceholder(agentEmail) || isPlaceholder(agentAddress)) {
    notFound();
  }

  return (
    <main id="main-content" className="relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <SiteHeader />

      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Copyright
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-5xl">
            DMCA Notice and Takedown
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            {SITE_CONFIG.name} respects the intellectual property of others and expects users to do the same. We comply with the Digital Millennium Copyright Act (DMCA, 17 USC §512). If you believe content on this site infringes your copyright, send a notice to our designated Copyright Agent below.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
            <Copyright className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-3 font-semibold text-foreground">Designated Copyright Agent</h2>
            <address className="not-italic text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">{agentName}</span>
              <br />
              {agentAddress}
              <br />
              <a href={`mailto:${agentEmail}`} className="underline hover:text-foreground">{agentEmail}</a>
            </address>
          </div>

          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
            <h2 className="mb-3 font-semibold text-foreground">What to include in your notice</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground leading-relaxed">
              <li>A physical or electronic signature of the copyright owner or someone authorised to act on their behalf.</li>
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>Identification of the material claimed to be infringing, with enough detail for us to locate it (URL is best).</li>
              <li>Your contact information: address, phone, email.</li>
              <li>A statement that you have a good-faith belief the use is not authorised by the copyright owner, agent, or law.</li>
              <li>A statement, under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or authorised to act on their behalf.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-severity-warning/30 bg-severity-warning/5 p-6">
            <AlertTriangle className="mb-3 h-5 w-5 text-severity-warning" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Misrepresentation is actionable</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Knowingly material misrepresentation in a DMCA notice (or counter-notice) can subject you to liability for damages under 17 USC §512(f). Consult an attorney if you are unsure.
            </p>
          </div>

          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
            <Mail className="mb-3 h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="mb-2 font-semibold text-foreground">Counter-notice</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If your content was removed in error, you may file a counter-notice with the same agent. We will forward it to the original complainant; if they do not file suit within 10–14 business days, we will restore the content.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
