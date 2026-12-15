import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `${SITE_CONFIG.name} Terms of Service: the agreement governing your use of our platform.`,
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 sm:py-24">
          <div className="mb-10 border-b border-border pb-8">
            <h1 className="mb-2 text-3xl font-bold text-foreground">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">Last updated: March 1, 2026
            </p>
          </div>

          <div className="space-y-10 text-sm leading-7 text-foreground/90">
            {/* ── 1. Acceptance ──────────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using the {SITE_CONFIG.name} platform and services
                (&ldquo;Services&rdquo;) provided by {SITE_CONFIG.legal.companyFull}
                (&ldquo;{SITE_CONFIG.name},&rdquo; &ldquo;we,&rdquo; or &ldquo;us&rdquo;), you
                agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;). If you
                are entering into these Terms on behalf of an organization, you represent
                that you have the authority to bind that organization.
              </p>
              <p className="mt-3">
                If you do not agree to these Terms, you may not access or use our Services.
                We reserve the right to modify these Terms at any time with 30 days&rsquo;
                notice to registered users.
              </p>
            </section>

            {/* ── 2. Use of Services ─────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                2. Use of Services
              </h2>
              <p className="mb-3">
                You agree to use the Services only for lawful purposes and in accordance
                with these Terms. You agree not to:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  Use the Services in any way that violates applicable federal, state,
                  local, or international laws or regulations
                </li>
                <li>
                  Attempt to gain unauthorized access to any portion of the Services or
                  any systems or networks connected to the Services
                </li>
                <li>
                  Use any automated means, including bots or scrapers, to access or
                  collect data from the Services
                </li>
                <li>
                  Transmit any content that is unlawful, harmful, defamatory, or that
                  infringes intellectual property rights
                </li>
                <li>
                  Interfere with or disrupt the integrity or performance of the Services
                </li>
              </ul>
            </section>

            {/* ── 3. Healthcare Disclaimer ───────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                3. Healthcare Disclaimer
              </h2>
              <p>
                {SITE_CONFIG.name} is a healthcare technology platform. The Services facilitate
                communication and record-keeping between licensed healthcare providers and
                their patients. <strong>{SITE_CONFIG.name} does not provide medical advice,
                diagnosis, or treatment.</strong> All clinical decisions remain the sole
                responsibility of licensed healthcare professionals.
              </p>
              <p className="mt-3">
                If you are experiencing a medical emergency, call 911 or your local
                emergency number immediately. Do not use the Services for emergency
                medical situations.
              </p>
            </section>

            {/* ── 4. Data Handling ───────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                4. Data Handling
              </h2>
              <p>
                Your use of the Services is also governed by our Privacy Policy, which is
                incorporated into these Terms by reference. We process personal
                information and Protected Health Information (PHI) as described in the
                Privacy Policy and, where applicable, pursuant to a signed Business
                Associate Agreement (BAA).
              </p>
              <p className="mt-3">
                You retain ownership of all data you submit to the Services. By submitting
                data, you grant {SITE_CONFIG.name} a limited license to process that data solely
                for the purpose of providing the Services.
              </p>
            </section>

            {/* ── 5. HIPAA Obligations ───────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                5. HIPAA Obligations
              </h2>
              <p className="mb-3">
                If you are a covered entity under HIPAA, or are a business associate
                processing PHI, you must execute a Business Associate Agreement with
                {SITE_CONFIG.name} before using the Services to process PHI. Our BAA:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  Governs permitted uses and disclosures of PHI by {SITE_CONFIG.name} as your
                  business associate
                </li>
                <li>
                  Obligates {SITE_CONFIG.name} to implement appropriate safeguards to protect PHI
                </li>
                <li>
                  Establishes breach notification obligations consistent with HITECH Act
                  requirements
                </li>
                <li>
                  Incorporates all required HIPAA business associate provisions under
                  45 CFR § 164.504(e)
                </li>
              </ul>
              <p className="mt-3">
                A Business Associate Agreement is included at no additional cost for all
                {SITE_CONFIG.name} subscription tiers.
              </p>
            </section>

            {/* ── 6. Limitation of Liability ─────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                6. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable law, {SITE_CONFIG.name} shall not
                be liable for any indirect, incidental, special, consequential, or
                punitive damages, including loss of profits, data, or goodwill, arising
                from your use of or inability to use the Services, even if we have been
                advised of the possibility of such damages.
              </p>
              <p className="mt-3">
                In no event shall {SITE_CONFIG.name}&apos;s total liability to you for all claims
                arising from or relating to these Terms or the Services exceed the greater
                of (a) the amounts paid by you to {SITE_CONFIG.name} in the 12 months preceding
                the claim, or (b) $100.
              </p>
              <p className="mt-3">
                Nothing in these Terms limits liability that cannot be excluded by
                applicable law, including liability for fraud, death, or personal injury
                caused by negligence.
              </p>
            </section>

            {/* ── 7. Governing Law ───────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                7. Governing Law
              </h2>
              <p>
                These Terms are governed by and construed in accordance with the laws of
                the {SITE_CONFIG.legal.jurisdiction}, without regard to its conflict of
                law provisions. You agree to submit to the exclusive jurisdiction of the
                state and federal courts located in {SITE_CONFIG.legal.jurisdiction} for
                any disputes arising from these Terms or the Services.
              </p>
              <p className="mt-3">
                For questions about these Terms, contact{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email.legal}`}
                  className="text-primary underline"
                >
                  {SITE_CONFIG.email.legal}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
