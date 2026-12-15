import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "HIPAA Notice of Privacy Practices",
  description:
    `${SITE_CONFIG.name} HIPAA Notice of Privacy Practices, how we protect your Protected Health Information (PHI).`,
};

const EFFECTIVE_DATE = "January 1, 2026";

export default function HipaaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 sm:py-24">
          <div className="mb-10 border-b border-border pb-8">
            <h1 className="mb-2 text-3xl font-bold text-foreground">
              HIPAA Notice of Privacy Practices
            </h1>
            <p className="text-sm text-muted-foreground">
              Effective date: {EFFECTIVE_DATE}
            </p>
          </div>

          <div className="space-y-10 text-sm leading-7 text-foreground/90">
            {/* -- 1. Our Commitment ---------------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                1. Our Commitment
              </h2>
              <p>
                {SITE_CONFIG.legal.companyFull} (&ldquo;{SITE_CONFIG.name},&rdquo;
                &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) is
                committed to protecting the privacy of Protected Health
                Information (PHI) in compliance with the Health Insurance
                Portability and Accountability Act of 1996 (HIPAA) and the
                Health Information Technology for Economic and Clinical Health
                Act (HITECH Act).
              </p>
              <p className="mt-3">
                This Notice describes how medical information about you may be
                used and disclosed, and how you can get access to this
                information. Please review it carefully.
              </p>
            </section>

            {/* -- 2. Information We Collect -------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                2. Information We Collect
              </h2>
              <p className="mb-3">
                In the course of providing healthcare services through our
                platform, we may collect the following categories of Protected
                Health Information:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  <strong>Patient demographics:</strong> name, date of birth,
                  address, phone number, email, and emergency contacts
                </li>
                <li>
                  <strong>Medical records:</strong> clinical notes, diagnoses,
                  treatment plans, and referral information
                </li>
                <li>
                  <strong>Lab results:</strong> diagnostic test results,
                  pathology reports, and imaging data
                </li>
                <li>
                  <strong>Prescription history:</strong> current and past
                  medications, dosages, and pharmacy information
                </li>
                <li>
                  <strong>Billing information:</strong> charges, payments,
                  account balances, and payment methods
                </li>
                <li>
                  <strong>Insurance details:</strong> policy numbers, coverage
                  information, and pre-authorization records
                </li>
                <li>
                  <strong>Appointment records:</strong> scheduling history,
                  cancellations, and provider assignments
                </li>
                <li>
                  <strong>Telehealth session data:</strong> session logs,
                  connection metadata, and in-session clinical documentation
                </li>
              </ul>
            </section>

            {/* -- 3. How We Use PHI --------------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                3. How We Use and Disclose PHI
              </h2>
              <p className="mb-3">
                We may use or disclose your PHI without your written
                authorization for the following purposes:
              </p>

              <h3 className="mt-4 mb-2 font-semibold text-foreground">
                3.1 Treatment
              </h3>
              <p>
                We use PHI to coordinate your care between healthcare providers,
                including sharing clinical information with specialists,
                referring physicians, pharmacies, and other members of your care
                team.
              </p>

              <h3 className="mt-4 mb-2 font-semibold text-foreground">
                3.2 Payment
              </h3>
              <p>
                We use PHI to process insurance claims, verify coverage, obtain
                pre-authorization, and manage billing and collections activities.
              </p>

              <h3 className="mt-4 mb-2 font-semibold text-foreground">
                3.3 Healthcare Operations
              </h3>
              <p>
                We use PHI for quality improvement programs, staff training and
                competency assessment, compliance auditing, and other internal
                operations necessary to run our practice.
              </p>
            </section>

            {/* -- 4. Your Rights Under HIPAA ------------------------------ */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                4. Your Rights Under HIPAA
              </h2>
              <p className="mb-3">
                You have the following rights regarding the PHI we maintain
                about you:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  <strong>Right to access your records:</strong> You may request
                  copies of your PHI in paper or electronic format. We will
                  provide the requested information within 30 days of your
                  request.
                </li>
                <li>
                  <strong>Right to request amendments:</strong> If you believe
                  your PHI is inaccurate or incomplete, you may request that we
                  amend it. We may deny the request in certain circumstances but
                  will provide a written explanation.
                </li>
                <li>
                  <strong>Right to an accounting of disclosures:</strong> You
                  may request a list of instances in which we disclosed your PHI
                  for purposes other than treatment, payment, or healthcare
                  operations.
                </li>
                <li>
                  <strong>Right to request restrictions:</strong> You may
                  request restrictions on how we use or disclose your PHI. We
                  are not required to agree to all requests, except when
                  disclosure is to a health plan for payment purposes and you
                  have paid in full out of pocket.
                </li>
                <li>
                  <strong>Right to confidential communications:</strong> You may
                  request that we communicate with you about health matters
                  through a specific method or at a specific location (e.g.,
                  only by mail to a particular address).
                </li>
                <li>
                  <strong>Right to file a complaint:</strong> If you believe
                  your privacy rights have been violated, you may file a
                  complaint with us or with the U.S. Department of Health and
                  Human Services (HHS). We will not retaliate against you for
                  filing a complaint.
                </li>
              </ul>
            </section>

            {/* -- 5. Minimum Necessary Standard --------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                5. Minimum Necessary Standard
              </h2>
              <p>
                We limit the use, disclosure, and request of PHI to the minimum
                amount necessary to accomplish the intended purpose. Our
                role-based access control system ensures that workforce members
                can access only the PHI required for their specific job
                functions.
              </p>
            </section>

            {/* -- 6. Business Associates ---------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                6. Business Associates
              </h2>
              <p>
                We may share PHI with third-party vendors (&ldquo;Business
                Associates&rdquo;) who perform services on our behalf that
                involve access to PHI. All Business Associates are required to
                sign a Business Associate Agreement (BAA) that obligates them to
                safeguard your information in accordance with HIPAA
                requirements.
              </p>
              <p className="mt-3">
                We maintain a current list of sub-processors and Business
                Associates. You may request this list by contacting our Privacy
                Officer at the address below.
              </p>
            </section>

            {/* -- 7. Breach Notification ---------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                7. Breach Notification
              </h2>
              <p>
                In the event of a breach of unsecured PHI, we will notify
                affected individuals without unreasonable delay and no later
                than 60 calendar days following discovery of the breach. For
                breaches affecting 500 or more individuals, we will also notify
                the U.S. Department of Health and Human Services (HHS) and
                prominent media outlets in the affected jurisdiction, as
                required by the HITECH Act.
              </p>
            </section>

            {/* -- 8. Contact ---------------------------------------------- */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                8. Contact
              </h2>
              <p>
                If you have questions about this Notice, wish to exercise any of
                your rights, or want to file a complaint, please contact our
                HIPAA Privacy Officer:
              </p>
              <address className="mt-3 not-italic space-y-1 text-foreground/80">
                <div>
                  HIPAA Privacy Officer, {SITE_CONFIG.legal.companyFull}
                </div>
                <div>
                  Email:{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.legal.hipaaOfficer}`}
                    className="text-primary underline"
                  >
                    {SITE_CONFIG.legal.hipaaOfficer}
                  </a>
                </div>
              </address>
              <p className="mt-4 text-xs text-muted-foreground">
                You may also file a complaint with the U.S. Department of Health
                and Human Services, Office for Civil Rights, at{" "}
                <a
                  href="https://www.hhs.gov/ocr"
                  className="text-primary underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.hhs.gov/ocr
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
