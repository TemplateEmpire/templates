import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { StatusContent } from "@/components/sections/status-content";

export const metadata: Metadata = {
  title: "System Status",
  description: "Real-time operational status of all Cortex platform services.",
};

export default function StatusPage() {
  return (
    <SiteShell>
      <StatusContent />
    </SiteShell>
  );
}
