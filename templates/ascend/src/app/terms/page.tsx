import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Ascend terms of service: the legal agreement governing your use of the platform.",
};

export default function TermsPage() {
  return (
    <SiteShell>
      <article className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-(--text-primary) sm:text-4xl mb-2">Terms of Service</h1>
          <p className="text-sm text-(--text-tertiary) mb-10">Last updated: March 15, 2026</p>

          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">1. Acceptance of Terms</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                By accessing or using Ascend, you agree to be bound by these Terms of Service. If you are using Ascend on behalf of an organisation, you represent that you have authority to bind that organisation.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">2. Account Responsibilities</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                You are responsible for maintaining the confidentiality of your account credentials. You must notify us immediately of any unauthorised use of your account. Accounts are non-transferable.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">3. Subscription & Billing</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                Subscriptions are billed monthly or annually as selected at checkout. All prices are exclusive of applicable taxes. Refunds are available within [REPLACE: YOUR REFUND WINDOW, e.g. 14 days] of purchase if fewer than 10% of learning modules have been accessed.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">4. Content Ownership</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                You retain full ownership of content you create on Ascend (courses, assessments, certificates). Ascend retains ownership of the platform, UI components, and proprietary algorithms. You grant Ascend a licence to host and display your content for service delivery.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">5. Acceptable Use</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                You agree not to use Ascend to distribute malware, infringe intellectual property, harass users, or violate applicable laws. We reserve the right to suspend accounts that violate these terms.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">6. Service Level</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                Ascend targets 99.9% uptime for all paid plans. Enterprise customers receive an SLA guarantee. Scheduled maintenance windows are communicated 48 hours in advance.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">7. Limitation of Liability</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                To the maximum extent permitted by law, Ascend&apos;s total liability shall not exceed the amount paid by you in the 12 months preceding the claim. We are not liable for indirect, incidental, or consequential damages.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">8. Governing Law and Dispute Resolution</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                <strong>IMPORTANT NOTICE: ARBITRATION AGREEMENT, CLASS ACTION WAIVER, AND JURY TRIAL WAIVER.</strong> The dispute-resolution clause below requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to [CUSTOMISE: opt-out email or postal address] within 30 days of first accepting these Terms. If you opt out, neither party will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.
              </p>
              <p className="text-sm text-(--text-secondary) leading-relaxed mt-3">
                These terms are governed by the laws of the State of California, USA. Disputes shall be resolved through binding arbitration in San Francisco, CA.
              </p>
            </section>
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
