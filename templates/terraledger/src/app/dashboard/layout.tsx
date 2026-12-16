import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/' },
  title: `Dashboard | ${SITE_CONFIG.name}`,
  description: `Your ${SITE_CONFIG.name} carbon accounting dashboard. Monitor Scope 1, 2, and 3 emissions, generate reports, and track ESG performance.`,
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionScope>
      <DashboardShell>{children}</DashboardShell>
    </MotionScope>
  );
}
