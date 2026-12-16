import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `${SITE.name} terms of service: the rules that govern your use of Orbit.`,
};

const SECTIONS = [
  {
    title: "1. Acceptance of terms",
    content:
      "By creating a workspace or using Orbit, you agree to these Terms of Service. If you are accepting on behalf of an organization, you represent that you have authority to bind that organization.",
  },
  {
    title: "2. Account responsibilities",
    content:
      "You are responsible for maintaining the security of your account credentials. You must notify us immediately of any unauthorized access. Workspace admins are responsible for managing team member access.",
  },
  {
    title: "3. Acceptable use",
    content:
      "You may not use Orbit to store or transmit malware, send spam, violate any applicable law, or attempt to gain unauthorized access to other accounts or systems. We reserve the right to suspend accounts that violate this policy.",
  },
  {
    title: "4. Data ownership",
    content:
      "You retain all rights to the data you create in Orbit. We do not claim ownership of your projects, issues, or files. You grant us a limited license to host, display, and process your data as needed to provide the service.",
  },
  {
    title: "5. Payment terms",
    content:
      "Paid plans are billed monthly or annually. Prices are in USD. You may cancel at any time; access continues until the end of your billing period. No refunds for partial periods.",
  },
  {
    title: "6. Service availability",
    content:
      "We aim to keep the service available at all times. Planned maintenance windows are announced 48 hours in advance. Enterprise plans include an SLA with financial credits for downtime exceeding the guarantee.",
  },
  {
    title: "7. Limitation of liability",
    content:
      "Orbit is provided 'as is'. To the maximum extent permitted by law, our aggregate liability is limited to the amount you paid in the 12 months preceding the claim. We are not liable for indirect, incidental, or consequential damages.",
  },
  {
    title: "8. Changes to terms",
    content:
      "We may update these terms with 30 days notice via email. Continued use after the notice period constitutes acceptance of the revised terms.",
  },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-4">Legal</p>
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">Terms of Service</h1>
          <p className="text-sm text-[var(--text-tertiary)]">Last updated: May 1, 2026</p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8">
          {SECTIONS.map((s) => (
            <div key={s.title}>
              <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">{s.title}</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.content}</p>
            </div>
          ))}
          <div className="border-t border-[var(--border-subtle)] pt-6">
            <p className="text-xs text-[var(--text-tertiary)]">
              Questions? Contact us at{" "}
              <a href={`mailto:${SITE.contact.legal}`} className="text-[var(--brand-accent-text)] underline underline-offset-2">
                {SITE.contact.legal}
              </a>
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
