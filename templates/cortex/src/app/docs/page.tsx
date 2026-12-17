import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { DocsContent } from "@/components/sections/docs-content";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Learn how to connect agents, configure governance rules, and get the most out of the Cortex platform.",
};

export default function DocsPage() {
  return (
    <SiteShell>
      <DocsContent />
    </SiteShell>
  );
}
