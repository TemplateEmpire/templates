import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Read ${SITE_CONFIG.name}'s Terms of Service governing your use of our B2B spend management platform.`,
};

const SECTIONS = [
  {
    title: "1. Acceptance of terms",
    body: `By accessing or using ${SITE_CONFIG.name}'s spend management platform and related services ("Services"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use our Services.\n\nThese Terms apply to all visitors, users, and others who access or use the Services. By using our Services, you represent that you are at least 18 years old and have the legal authority to enter into a binding agreement.`,
  },
  {
    title: "2. Account registration",
    body: `To access certain features of the Services, you must register for an account. You agree to: provide accurate, current, and complete information; maintain and promptly update your account information; maintain the security of your password; accept responsibility for all activities that occur under your account; and immediately notify us of any unauthorized use of your account.\n\nWe reserve the right to disable any account at any time if we believe you have violated these Terms.`,
  },
  /* CUSTOMISE: Only include section 3 if you are a regulated entity. */
  ...(SITE_CONFIG.compliance.isRegulated ? [{
    title: "3. KYB requirements",
    body: `${SITE_CONFIG.name} is a regulated financial services provider. As required by applicable law (including the Bank Secrecy Act and FinCEN regulations), we must verify the identity of our business customers ("Know Your Business" or KYB). You agree to provide accurate documentation and information as requested during the verification process. Failure to complete KYB verification may result in restricted or suspended access to certain Services.`,
  }] : []),
  {
    title: "4. Prohibited uses",
    body: `You may not use our Services: in any way that violates applicable federal, state, local, or international law or regulation; to transmit any unsolicited or unauthorized advertising or promotional material; to engage in any money laundering, terrorist financing, or other illegal financial activities; to impersonate or attempt to impersonate ${SITE_CONFIG.name}, a ${SITE_CONFIG.name} employee, another user, or any other person or entity; or in any way that could disable, overburden, damage, or impair our Services.`,
  },
  {
    title: "5. Fees and payment",
    body: `Access to certain features requires a paid subscription. By selecting a paid plan, you agree to pay the applicable subscription fees. All fees are exclusive of applicable taxes. ${SITE_CONFIG.name} reserves the right to change pricing with 30 days' notice. Refunds are governed by our Refund Policy available at ${SITE_CONFIG.url}/refunds.`,
  },
  {
    title: "6. Intellectual property",
    body: `The Services and their original content, features, and functionality are and will remain the exclusive property of ${SITE_CONFIG.name} Financial, Inc. and its licensors. Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of ${SITE_CONFIG.name}.`,
  },
  {
    title: "7. Limitation of liability",
    body: `In no event shall ${SITE_CONFIG.name}, its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of (or inability to access or use) the Services.`,
  },
  {
    title: "8. Governing law",
    body: `These Terms shall be governed and construed in accordance with the laws of England and Wales, without regard to its conflict of law provisions. Disputes are handled by the courts of England and Wales.\n\nIMPORTANT NOTICE. IF YOU ELECT BINDING ARBITRATION ABOVE: this clause requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to [CUSTOMISE: opt-out email or postal address] within 30 days of first accepting these Terms. If you opt out, neither party will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.`,
  },
  {
    title: "9. Changes to terms",
    body: `We reserve the right to modify these Terms at any time. We will provide notice of significant changes by updating the date at the top of these Terms and/or by sending an email notification. Your continued use of the Services after any changes constitutes your acceptance of the new Terms.`,
  },
  {
    title: "10. Contact",
    body: `If you have questions about these Terms, please contact us at:\n\n${SITE_CONFIG.email.legal}\n${SITE_CONFIG.legalEntity.companyName}\n${SITE_CONFIG.legalEntity.registeredAddress}`,
  },
];

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-20">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <p className="text-sm text-muted-foreground">Last updated: December 1, 2024</p>
          <h1 className="mt-2 text-4xl font-bold text-foreground">Terms of Service</h1>
          <p className="mt-4 text-muted-foreground">
            Please read these Terms of Service carefully before using {SITE_CONFIG.name}&apos;s platform. These Terms govern your use of our Services and form a legally binding agreement between you and {SITE_CONFIG.legalEntity.companyName}.
          </p>
          <div className="mt-12 space-y-10">
            {SECTIONS.map((s) => (
              <section key={s.title}>
                <h2 className="text-lg font-bold text-foreground">{s.title}</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
