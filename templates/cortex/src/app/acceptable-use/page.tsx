import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { LegalContent } from "@/components/sections/legal-content";

export const metadata: Metadata = {
  title: "Acceptable Use Policy",
  description: "Guidelines for acceptable use of the Cortex platform.",
};

const SECTIONS = [
  { heading: "Overview", body: "This Acceptable Use Policy (AUP) governs how you may use the Cortex platform. By using our services, you agree to comply with these guidelines. Violation may result in suspension or termination of your account." },
  { heading: "Permitted Use", body: "Cortex is designed for building, monitoring, and governing AI agent systems in business and research contexts. You may use the platform to orchestrate agents, analyse traces, manage approvals, and integrate with your existing tools and workflows." },
  { heading: "Prohibited Activities", body: "You may not use Cortex to: deploy agents that generate illegal content; conduct unauthorised surveillance; distribute malware or spam; attempt to circumvent rate limits or security controls; impersonate other users or organisations; or process data in violation of applicable privacy laws." },
  { heading: "Agent Governance", body: "You are responsible for the actions of agents deployed through your account. All agent actions must comply with applicable laws and regulations. High-risk agent actions should be configured with appropriate human-in-the-loop approval gates." },
  { heading: "Resource Limits", body: "Fair usage policies apply to API calls, token consumption, and storage. Sustained usage significantly exceeding your plan limits may be throttled. Enterprise customers can negotiate custom limits." },
  { heading: "Reporting Violations", body: "If you become aware of any violation of this policy, please report it to abuse@example.com. We investigate all reports and take appropriate action." },
];

export default function AcceptableUsePage() {
  return (
    <SiteShell>
      <LegalContent title="Acceptable Use Policy" lastUpdated="February 1, 2026" sections={SECTIONS} />
    </SiteShell>
  );
}
