/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Stats, feature claims, and capability figures below are illustrative
 * placeholders ("10PB+ Log capacity", "500K Events/sec", "2,000+
 * Correlation rules", "5s Alert latency", "200+ connectors").
 * Replace every metric with your own verifiable numbers before
 * publishing. See DEMO_CONTENT.md.
 * ─────────────────────────────────────────────────────────────── */
import { ProductPage } from "@/components/product/product-page";
import { BarChart2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata = { title: "SIEM" };

export default function SIEMPage() {
  return (
    <ProductPage
      badge="SIEM"
      badgeColor="bg-info/10 border-info/30 text-info"
      icon={<BarChart2 className="h-3.5 w-3.5" />}
      headline="Security Information & Event Management"
      subheadline={`Centralise all your security telemetry in one place. ${SITE_CONFIG.name} SIEM ingests log data at scale, normalises it, and surfaces the signals that matter, fast.`}
      stats={[
        { value: "10PB+",  label: "Log capacity" },
        { value: "500K",  label: "Events/sec" },
        { value: "2,000+",label: "Correlation rules" },
        { value: "5s",    label: "Alert latency" },
      ]}
      features={[
        { title: "Universal Log Ingestion",    desc: "Collect from any source: cloud, on-prem, SaaS, containers, endpoints. A library of pre-built connectors plus a universal log shipper." },
        { title: "Real-Time Correlation",      desc: "A maintained library of correlation rules updated regularly by our threat research team. Build custom rules with no-code or YARA-L." },
        { title: "Behavioural Analytics (UEBA)", desc: "Machine learning models baseline normal behaviour and flag anomalies, lateral movement, data exfiltration, privilege abuse." },
        { title: "Long-Term Retention",        desc: "Hot-warm-cold tiering keeps 13 months of searchable logs. Compressed cold storage available for compliance requirements up to 7 years." },
        { title: "Search & Investigation",     desc: "Sub-second search across billions of events. Pivot from alert to raw log to timeline view in seconds, not minutes." },
        { title: "Pre-Built Dashboards",       desc: "SOC overview, executive summary, compliance, cloud activity, network, a starter set of dashboards ready on day one." },
      ]}
      useCases={[
        "SOC Tier 1 triage and alert routing",
        "Insider threat detection via UEBA",
        "Cloud security posture monitoring across major public cloud providers",
        "Network traffic analysis and east-west detection",
        "Regulatory log retention (PCI, HIPAA, SOC2)",
        "Mergers & acquisition security due diligence",
      ]}
      ctaText="See SIEM Demo"
    />
  );
}

