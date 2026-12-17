import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { CtaBanner } from "@/components/sections/cta-banner";
import { AboutContent } from "@/components/sections/about-content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Cortex was founded to solve the hardest problem in AI: making multi-agent systems trustworthy, observable, and safe for production use.",
};

export default function AboutPage() {
  return (
    <SiteShell>
      <AboutContent />
      <CtaBanner />
    </SiteShell>
  );
}
