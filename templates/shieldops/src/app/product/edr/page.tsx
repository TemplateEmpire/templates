/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Stats, feature claims, and capability figures below are illustrative
 * placeholders for design demonstration. Replace every metric
 * ("1M+ Endpoints protected", "99.7% Detection rate", etc.) with your
 * own verifiable numbers before publishing. See DEMO_CONTENT.md.
 * ─────────────────────────────────────────────────────────────── */
import { ProductPage } from "@/components/product/product-page";
import { Monitor } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata = { title: "EDR" };

export default function EDRPage() {
  return (
    <ProductPage
      badge="Endpoint Detection & Response"
      badgeColor="bg-safe/10 border-safe/30 text-safe"
      icon={<Monitor className="h-3.5 w-3.5" />}
      headline="Endpoint Detection & Response"
      subheadline={`See everything happening on every endpoint in real time. ${SITE_CONFIG.name} EDR combines AI-powered threat detection, live forensics, and one-click remote isolation to stop breaches before they spread.`}
      stats={[
        { value: "1M+", label: "Endpoints protected" },
        { value: "<1%",        label: "CPU overhead" },
        { value: "99.7%",      label: "Detection rate" },
        { value: "30s",        label: "Isolation time" },
      ]}
      features={[
        { title: "AI-Powered Threat Detection",   desc: "Behavioural AI models identify malicious activity (fileless attacks, LOLBins, credential dumping) even against zero-day threats." },
        { title: "Live Process Visibility",        desc: "Real-time process tree, network connections, file writes, and registry changes. Spot suspicious behaviour the moment it happens." },
        { title: "One-Click Isolation",            desc: "Instantly isolate any endpoint from the network while maintaining your management channel for live investigation." },
        { title: "Threat Hunting",                 desc: "Query your entire fleet with SQL-like EDR queries. Hunt for IOCs, suspicious patterns, or custom hypotheses across all endpoints at once." },
        { title: "Automated Remediation",          desc: "Kill processes, remove malicious files, roll back registry changes, and restore quarantined files, all from the console." },
        { title: "Forensic Timeline",              desc: "Reconstruct the full attack chain: initial access → execution → persistence → exfiltration. Every event timestamped and attributed." },
      ]}
      useCases={[
        "Zero-day and fileless malware detection",
        "Ransomware pre-execution blocking and rollback",
        "Insider threat behavioural monitoring",
        "Remote forensic investigation without travel",
        "Compliance evidence collection for endpoints",
        "Managed detection & response (MDR) operations",
      ]}
      ctaText="Deploy EDR Agent"
    />
  );
}

