import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { IntegrationsContent } from "@/components/sections/integrations-content";

export const metadata: Metadata = {
  title: "Integrations",
  description:
    "Connect Cortex with your LLM providers, frameworks, databases, and DevOps tools.",
};

export default function IntegrationsPage() {
  return (
    <SiteShell>
      <IntegrationsContent />
    </SiteShell>
  );
}
