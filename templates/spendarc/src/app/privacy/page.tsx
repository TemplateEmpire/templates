/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Learn how ${SITE_CONFIG.name} collects, uses, and protects your personal data in compliance with GDPR and CCPA.`,
};

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: `We collect information you provide directly to us, such as when you create an account, submit a KYB application, or contact our support team. This includes: name, email address, phone number, company information, government-issued ID (for KYB verification), and financial information required for regulatory compliance.\n\nWe also automatically collect certain information when you use our Services, including log data (IP address, browser type, pages visited), device information, and usage patterns.`,
  },
  {
    title: "2. How we use your information",
    body: `We use the information we collect to: provide, maintain, and improve our Services; process transactions and send related information; verify your identity and your business for compliance purposes (KYB/KYC); send promotional communications (with your consent); respond to your comments and questions; and comply with legal obligations.`,
  },
  {
    title: "3. Information sharing",
    body: `We do not sell your personal information. We may share your information with: service providers who assist in our operations (subject to confidentiality agreements); financial institutions and payment networks required to process transactions; regulatory and law enforcement bodies when legally required; and business partners with your explicit consent.\n\nIn the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.`,
  },
  {
    title: "4. Data security",
    body: `We implement industry-standard security measures including AES-256 encryption at rest, TLS 1.3 in transit, and multi-factor authentication. While we strive to protect your personal information, no method of transmission over the Internet or method of electronic storage is 100% secure.`,
  },
  {
    title: "5. Data retention",
    body: `We retain personal information for as long as necessary to provide our Services and comply with legal obligations. Financial records are retained for 7 years as required by applicable law. You may request deletion of your account and associated personal data, subject to our legal retention requirements.`,
  },
  {
    title: "6. Your rights",
    body: `Depending on your location, you may have the following rights:\n\n• Right of access (Art 15 GDPR): you can request a copy of the personal data we hold about you.\n• Right to rectification (Art 16 GDPR): you can ask us to correct inaccurate or incomplete data.\n• Right to erasure (Art 17 GDPR): you can ask us to delete your data (right to be forgotten), subject to our legal retention obligations.\n• Right to restriction of processing (Art 18 GDPR): you can ask us to pause processing of your data in certain circumstances.\n• Right to data portability (Art 20 GDPR): you can request your data in a structured, machine-readable format.\n• Right to object (Art 21 GDPR): you can object to processing based on legitimate interests or for direct marketing.\n• Right not to be subject to solely automated decisions (Art 22 GDPR): you can request human review of decisions made solely by automated means that significantly affect you.\n• Right to withdraw consent (Art 7(3) GDPR): where processing is based on consent, you can withdraw it at any time without affecting the lawfulness of prior processing.\n• Right to lodge a complaint. If you believe we have mishandled your data, you have the right to lodge a complaint with the relevant supervisory authority (e.g. the UK ICO at ico.org.uk, or your national EU data protection authority).\n• California rights (CCPA / CPRA), California residents have the right to know what personal information we collect, to delete it, to opt out of its sale or sharing, and to non-discrimination for exercising these rights.\n\nTo exercise any of these rights, contact us at: ${SITE_CONFIG.email.dpo}`,
  },
  {
    title: "7. Do Not Track / Global Privacy Control",
    body: `We honour the Global Privacy Control (GPC) signal, treating it as an opt-out of the sale or sharing of your personal data as required under applicable US state privacy laws (CCPA/CPRA and related statutes). No further action is needed if your browser or extension sends a GPC signal. We will automatically apply opt-out treatment.\n\nWe also respect Do Not Track (DNT) browser signals where technically feasible. Note that DNT does not carry the same legal weight as GPC and our ability to honour it depends on third-party service providers.`,
  },
  {
    title: "8. Cookies",
    body: `We use cookies and similar tracking technologies to track activity on our Services. You can instruct your browser to refuse all cookies or indicate when a cookie is being sent. However, some parts of our Services may not function properly without cookies.`,
  },
  {
    title: "9. Changes to this policy",
    body: `We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date. Your continued use of the Services after changes constitutes acceptance of the updated policy.`,
  },
  {
    title: "10. Contact us",
    body: `If you have questions about this Privacy Policy, please contact us at:\n\n${SITE_CONFIG.legalEntity.companyName}\n${SITE_CONFIG.legalEntity.registeredAddress}\n${SITE_CONFIG.email.dpo}`,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-20">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <p className="text-sm text-muted-foreground">Last updated: December 1, 2024</p>
          <h1 className="mt-2 text-4xl font-bold text-foreground">Privacy Policy</h1>
          <p className="mt-4 text-muted-foreground">
            {SITE_CONFIG.legalEntity.companyName} (&ldquo;{SITE_CONFIG.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our spend management platform and related services (&ldquo;Services&rdquo;).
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
