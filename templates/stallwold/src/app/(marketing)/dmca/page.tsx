/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `DMCA Notice | ${SITE_CONFIG.productName}`,
  description: `Submit a DMCA copyright takedown notice or counter-notice to ${SITE_CONFIG.legalEntity.companyName}.`,
};

export default function DmcaPage() {
  // Page only rendered when the developer ships to the US — region-conditional.
  if (!SITE_CONFIG.regions.us) notFound();

  const dmca = SITE_CONFIG.compliance.dmca;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          DMCA Notice &amp; Takedown Procedure
        </h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground">
          17 U.S.C. § 512 &middot; Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      <div className="prose prose-base prose-zinc max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:scroll-mt-20">
        <p>
          {SITE_CONFIG.legalEntity.companyName} respects the intellectual
          property rights of others. If you believe content on{' '}
          {SITE_CONFIG.productName} infringes your copyright, you can submit a
          DMCA notice using the procedure below.
        </p>

        <h2 id="agent">1. Designated DMCA Agent</h2>
        <address className="not-italic">
          <strong>{dmca.agentName}</strong>
          <br />
          {dmca.agentAddress}
          <br />
          Email: <a href={`mailto:${dmca.agentEmail}`}>{dmca.agentEmail}</a>
        </address>

        <h2 id="notice">2. How to Submit a Takedown Notice</h2>
        <p>
          Send a written notice to the agent above containing all of the
          following (17 U.S.C. § 512(c)(3)):
        </p>
        <ol>
          <li>Your physical or electronic signature.</li>
          <li>Identification of the copyrighted work claimed to be infringed (or a representative list if multiple works).</li>
          <li>Identification of the allegedly infringing material, with enough detail (URL is best) for us to locate it.</li>
          <li>Your contact information: name, address, telephone number, and email.</li>
          <li>A statement that you have a good-faith belief that the disputed use is not authorised by the copyright owner, its agent, or the law.</li>
          <li>A statement, made under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or authorised to act on the owner&rsquo;s behalf.</li>
        </ol>

        <h2 id="counter">3. Counter-Notice</h2>
        <p>
          If your content was removed in response to a DMCA notice and you
          believe the removal was a mistake or misidentification, you can submit
          a counter-notice under 17 U.S.C. § 512(g)(3). It must include:
        </p>
        <ol>
          <li>Your physical or electronic signature.</li>
          <li>Identification of the removed material and the location it was removed from.</li>
          <li>A statement under penalty of perjury that you have a good-faith belief the material was removed by mistake.</li>
          <li>Your name, address, telephone number, and a statement consenting to the jurisdiction of the federal district court for your address.</li>
        </ol>

        <h2 id="repeat">4. Repeat-Infringer Policy</h2>
        <p>
          We terminate the accounts of users we determine to be repeat copyright
          infringers, in accordance with 17 U.S.C. § 512(i).
        </p>

        <h2 id="false">5. Misrepresentation</h2>
        <p>
          Knowingly submitting a false notice may result in liability for
          damages, including costs and attorneys&rsquo; fees, under 17 U.S.C. §
          512(f).
        </p>
      </div>
    </div>
  );
}
