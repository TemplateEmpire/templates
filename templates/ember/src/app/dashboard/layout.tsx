import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
  description: `Your ${SITE_CONFIG.name} dashboard: track key metrics, manage your account, and access all your startup tools.`,
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell>
      <DashboardTransition>{children}</DashboardTransition>
    </DashboardShell>
  );
}
