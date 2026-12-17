import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { FeaturesContent } from "@/components/sections/features-content";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore the full capabilities of Cortex: agent orchestration, reasoning traces, approval gates, analytics, and more.",
};

export default function FeaturesPage() {
  return (
    <SiteShell>
      <FeaturesContent />
    </SiteShell>
  );
}
