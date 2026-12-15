/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Stats, feature claims, and capability figures below are illustrative
 * placeholders ("400+ Threat feeds", "2.8B IOCs tracked", "<1s
 * Enrichment latency", "99.9% Feed uptime"). Replace every metric with
 * your own verifiable numbers before publishing. See DEMO_CONTENT.md.
 * ─────────────────────────────────────────────────────────────── */
import { ProductPage } from "@/components/product/product-page";
import { Radio } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata = { title: "Threat Intelligence" };

export default function ThreatIntelPage() {
  return (
    <ProductPage
      badge="Threat Intelligence"
      badgeColor="bg-critical/10 border-critical/30 text-critical"
      icon={<Radio className="h-3.5 w-3.5" />}
      headline="Real-Time Global Threat Intelligence"
      subheadline={`Ingest, correlate, and act on threat signals at scale. ${SITE_CONFIG.name} aggregates commercial and open-source feeds and enriches every indicator with MITRE ATT&CK context.`}
      stats={[
        { value: "400+",  label: "Threat feeds" },
        { value: "2.8B",  label: "IOCs tracked" },
        { value: "<1s",   label: "Enrichment latency" },
        { value: "99.9%", label: "Feed uptime" },
      ]}
      features={[
        { title: "Automated IOC Enrichment",   desc: "Every IP, domain, hash, and URL enriched with reputation scores, geolocation, ASN, and malware family tags in under a second." },
        { title: "MITRE ATT&CK Mapping",       desc: "Threat actors and campaigns auto-mapped to MITRE techniques and tactics for immediate analyst context." },
        { title: "Feed Aggregation",            desc: "Commercial and open-source feeds normalised into a unified schema. No more feed management overhead." },
        { title: "Custom Threat Profiles",      desc: "Build tailored watchlists for your sector, geography, and supply chain. Get alerted only on what matters to you." },
        { title: "Diamond Model Analysis",      desc: "Adversary, capability, infrastructure, and victim modelling for structured threat attribution." },
        { title: "API-First Intelligence",      desc: "REST + STIX/TAXII APIs for bi-directional integration with any SIEM, SOAR, or ticketing system." },
      ]}
      useCases={[
        "Proactive threat hunting based on actor TTPs",
        "Automated IOC blocking across firewall and EDR",
        "Executive threat briefings with sector-specific context",
        "Vulnerability prioritisation using exploit intelligence",
        "Supply chain risk monitoring",
        "Dark web monitoring for credential exposure",
      ]}
      ctaText="Start Free Trial"
    />
  );
}

