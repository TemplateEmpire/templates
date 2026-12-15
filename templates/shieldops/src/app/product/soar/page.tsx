/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Stats, feature claims, and capability figures below are illustrative
 * placeholders ("90% Reduction in MTTR", "500+ Pre-built playbooks",
 * "300+ Integrations"). Replace every metric with your own verifiable
 * numbers before publishing. See DEMO_CONTENT.md.
 * ─────────────────────────────────────────────────────────────── */
import { ProductPage } from "@/components/product/product-page";
import { Zap } from "lucide-react";

export const metadata = { title: "SOAR" };

export default function SOARPage() {
  return (
    <ProductPage
      badge="SOAR"
      badgeColor="bg-warning/10 border-warning/30 text-warning"
      icon={<Zap className="h-3.5 w-3.5" />}
      headline="Security Orchestration, Automation & Response"
      subheadline="Turn hours of manual incident response into seconds. Build no-code playbooks that automatically contain threats, notify stakeholders, and collect evidence, while your team sleeps."
      stats={[
        { value: "90%",   label: "Reduction in MTTR" },
        { value: "500+",  label: "Pre-built playbooks" },
        { value: "300+",  label: "Integrations" },
        { value: "24/7",                         label: "Autonomous response" },
      ]}
      features={[
        { title: "Visual Playbook Builder",  desc: "Drag-and-drop workflow editor. Build complex multi-step response playbooks without writing a single line of code." },
        { title: "Auto-Containment",         desc: "Isolate endpoints, block IPs, suspend accounts, and quarantine files automatically based on alert severity and playbook logic." },
        { title: "Case Management",          desc: "Unified case view with timeline, evidence locker, collaboration notes, and SLA tracking. Integrates with your ticketing, ITSM, and on-call paging tools." },
        { title: "Broad Integration Library",desc: "Native connectors for firewalls, EDR, IAM, cloud providers, ticketing systems, and communication platforms." },
        { title: "Playbook Templates",       desc: "A library of pre-built templates for common scenarios: phishing, ransomware, lateral movement, data breach. Customise and deploy in minutes." },
        { title: "Metrics & SLA Tracking",   desc: "MTTR, MTTD, closure rate, analyst workload, full SOC performance metrics out of the box." },
      ]}
      useCases={[
        "Automated phishing triage and remediation",
        "Ransomware containment and rollback",
        "Brute-force account lockout and notification",
        "Vulnerability scan → ticket → patch tracking",
        "Cloud resource misconfiguration auto-remediation",
        "Cross-team incident escalation and stakeholder comms",
      ]}
      ctaText="Try SOAR Free"
    />
  );
}

