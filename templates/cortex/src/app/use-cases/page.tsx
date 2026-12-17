import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { UseCasesContent } from "@/components/sections/use-cases-content";

export const metadata: Metadata = {
  title: "Use Cases",
  description:
    "How teams use Cortex for customer support, code review, data pipelines, research, and more.",
};

export default function UseCasesPage() {
  return (
    <SiteShell>
      <UseCasesContent />
    </SiteShell>
  );
}
