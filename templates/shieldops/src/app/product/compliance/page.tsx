/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Stats and framework mappings below are illustrative placeholders
 * ("80% Audit prep time saved", "1,200+ Controls automated",
 * SOC 2 / ISO 27001 / HIPAA / PCI-DSS / FedRAMP / GDPR). Shipping any
 * compliance claim without the underlying certification is a
 * regulated-industry risk — replace every entry with your own earned
 * attestations before publishing. See DEMO_CONTENT.md.
 * ─────────────────────────────────────────────────────────────── */
import { ProductPage } from "@/components/product/product-page";
import { ClipboardCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata = { title: "Compliance" };

export default function CompliancePage() {
  return (
    <ProductPage
      badge="Compliance Automation"
      badgeColor="bg-info/10 border-info/30 text-info"
      icon={<ClipboardCheck className="h-3.5 w-3.5" />}
      headline="Continuous Compliance, Automated"
      subheadline={`Stop spending months on audit prep. ${SITE_CONFIG.name} maps every security control to SOC 2, ISO 27001, HIPAA, PCI-DSS, FedRAMP, and GDPR, and keeps evidence continuously collected.`}
      stats={[
        { value: "6",                                       label: "Frameworks supported" },
        { value: "80%",             label: "Audit prep time saved" },
        { value: "1,200+",          label: "Controls automated" },
        { value: "All",                                     label: "Frameworks under one roof" },
      ]}
      features={[
        { title: "Multi-Framework Mapping",     desc: "One control implementation mapped across all applicable frameworks. Fix it once, satisfy SOC 2, ISO 27001, and HIPAA simultaneously." },
        { title: "Continuous Evidence Collection", desc: "Automated screenshots, config snapshots, access reviews, and policy acknowledgements collected daily, not scrambled at audit time." },
        { title: "Control Gap Analysis",        desc: "Instant visibility into which controls are passing, failing, or at risk. Drill into any control for root cause and remediation guidance." },
        { title: "Vendor Risk Management",      desc: "Automated security questionnaires for third-party vendors with tracking, scoring, and re-assessment scheduling." },
        { title: "Audit Workspace",             desc: "Invite auditors to a read-only workspace. Share evidence packages instantly. No more spreadsheets, ZIP files, or back-and-forth emails." },
        { title: "Policy Library",              desc: "Pre-written policy templates aligned to your selected frameworks. Customise, version-control, and track employee acknowledgements." },
      ]}
      useCases={[
        "SOC 2 Type I and Type II readiness",
        "ISO 27001 certification and recertification",
        "HIPAA Business Associate Agreement compliance",
        "PCI-DSS scope reduction and QSA audit support",
        "FedRAMP Moderate authorisation",
        "GDPR Article 32 technical measure documentation",
      ]}
      ctaText="Start Compliance Audit"
    />
  );
}

