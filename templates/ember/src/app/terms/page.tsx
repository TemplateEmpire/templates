"use client";

import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
/* DEMO_CONTENT — Replace all REPLACE WITH... placeholders via SITE_CONFIG
 * before publishing. In particular, the governing-law jurisdiction in
 * section 8 MUST be updated to match your registered legal entity. */
import { SITE_CONFIG } from "@/config/site";

interface LegalSection {
  id: string;
  title: string;
  content: string;
}

const SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: `By accessing or using the ${SITE_CONFIG.name} platform ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not access or use the Service. These Terms constitute a legally binding agreement between you and ${SITE_CONFIG.legal.companyFull} ("${SITE_CONFIG.name}," "we," "us," or "our").

We reserve the right to update or modify these Terms at any time. We will notify you of material changes by email or through the Service. Your continued use of the Service after any changes constitutes your acceptance of the new Terms. If you do not agree to the revised Terms, you must stop using the Service.`,
  },
  {
    id: "description",
    title: "2. Description of Service",
    content: `${SITE_CONFIG.name} provides a cloud-based startup platform that includes analytics, workflow automation, integrations, team collaboration tools, and developer APIs ("Service"). The Service is provided on a subscription basis with different tiers offering varying levels of functionality as described on our pricing page.

We may update, modify, or discontinue any feature of the Service at any time with or without notice. We are not liable to you or any third party for any modification, suspension, or discontinuation of the Service. We will use commercially reasonable efforts to provide advance notice of material changes that may adversely affect your use of the Service.`,
  },
  {
    id: "accounts",
    title: "3. User Accounts",
    content: `To access the Service, you must create an account and provide accurate, current, and complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.

You agree to: (a) immediately notify ${SITE_CONFIG.name} of any unauthorized use of your account; (b) ensure that you log out of your account at the end of each session when accessing the Service from a shared computer; and (c) not share your account credentials with any third party without our prior written consent.

${SITE_CONFIG.name} reserves the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or create security risks for the Service or other users.`,
  },
  {
    id: "acceptable-use",
    title: "4. Acceptable Use Policy",
    content: `You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to use the Service to: (a) violate any applicable local, state, national, or international law or regulation; (b) transmit any material that is defamatory, offensive, or otherwise objectionable; (c) impersonate any person or entity; (d) transmit any unsolicited or unauthorized advertising or promotional material; (e) engage in any conduct that restricts or inhibits anyone's use or enjoyment of the Service.

You are solely responsible for all data, content, and materials you submit to or through the Service. You represent and warrant that you have all rights necessary to submit such content and that it does not violate any third-party rights.`,
  },
  {
    id: "intellectual-property",
    title: "5. Intellectual Property",
    content: `The Service and its original content, features, and functionality are and will remain the exclusive property of ${SITE_CONFIG.name} Technologies, Inc. and its licensors. The Service is protected by copyright, trademark, and other laws. Our trademarks and trade dress may not be used in connection with any product or service without our prior written consent.

You retain ownership of any data or content you submit to the Service. By submitting content, you grant ${SITE_CONFIG.name} a worldwide, non-exclusive, royalty-free license to use, copy, modify, and display your content solely for the purpose of providing the Service to you.`,
  },
  {
    id: "termination",
    title: "6. Termination",
    content: `We may terminate or suspend your access to the Service immediately, without prior notice, if you breach these Terms. Upon termination, your right to use the Service will immediately cease.

You may cancel your subscription at any time through your account settings. Cancellation will take effect at the end of your current billing period. We do not provide refunds for partial billing periods, except as required by applicable law.

Upon termination, we will retain your data for 30 days during which you may export it. After this period, your data will be permanently deleted unless we are required to retain it by law.`,
  },
  {
    id: "disclaimers",
    title: "7. Disclaimers and Limitations",
    content: `THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMITTED BY LAW, ${SITE_CONFIG.name.toUpperCase()} DISCLAIMS ALL WARRANTIES, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.

IN NO EVENT SHALL ${SITE_CONFIG.name.toUpperCase()} BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR BUSINESS, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICE, EVEN IF ${SITE_CONFIG.name.toUpperCase()} HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

OUR TOTAL LIABILITY TO YOU FOR ANY CLAIMS ARISING FROM THESE TERMS OR YOUR USE OF THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID TO ${SITE_CONFIG.name.toUpperCase()} IN THE TWELVE MONTHS PRECEDING THE CLAIM.`,
  },
  {
    id: "governing-law",
    title: "8. Governing Law",
    content: `These Terms shall be governed by and construed in accordance with the laws of ${SITE_CONFIG.legalEntity.jurisdiction}, without regard to its conflict of law provisions. Any dispute arising under or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts of ${SITE_CONFIG.legalEntity.jurisdiction}.

If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary so that these Terms will otherwise remain in full force and effect.

Our failure to enforce any right or provision of these Terms will not be considered a waiver of those rights. These Terms, together with our Privacy Policy, constitute the entire agreement between you and ${SITE_CONFIG.name} regarding the Service.`,
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-10"
          >
            <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-(--fg) mb-3">Terms of Service</h1>
            <p className="text-sm text-(--muted-fg)">Last updated: March 1, 2026</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
            {/* TOC Sidebar */}
            <aside className="lg:col-span-1">
              <div className="sticky top-24 rounded-xl bg-(--muted) border border-(--border) p-5">
                <p className="text-xs font-bold text-(--muted-fg) uppercase tracking-wider mb-3">Contents</p>
                <nav>
                  <ul className="space-y-1">
                    {SECTIONS.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block text-sm text-(--muted-fg) hover:text-(--primary) transition-colors py-0.5"
                        >
                          {section.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </aside>

            {/* Content */}
            <div className="lg:col-span-3 space-y-10">
              <p className="text-(--muted-fg) leading-relaxed">
                Please read these Terms of Service carefully before using the {SITE_CONFIG.name} platform. By using our service, you agree to be bound by these terms.
              </p>
              {SECTIONS.map((section, i) => (
                <motion.section
                  key={section.id}
                  id={section.id}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                  className="scroll-mt-24"
                >
                  <h2 className="font-display font-bold text-2xl text-(--fg) mb-4">{section.title}</h2>
                  <div className="space-y-3">
                    {section.content.split("\n\n").map((paragraph, j) => (
                      <p key={j} className="text-(--muted-fg) leading-relaxed text-sm">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </motion.section>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
