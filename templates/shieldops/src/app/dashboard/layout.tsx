import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

/* MotionScope wraps the dashboard sub-tree so that `MotionConfig
   reducedMotion="user"` applies to every raw `motion.*` user inside
   (dashboard-shell sidebar layoutId, command-palette AnimatePresence,
   settings tab indicator, threat-feed/triage/vulnerabilities/compliance
   whileInView entry animations). MotionConfig is no longer mounted at
   the root in `providers.tsx`, so motion-free marketing/legal routes
   ship zero Motion runtime in their initial bundle. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionScope>
      <DashboardShell>{children}</DashboardShell>
    </MotionScope>
  );
}
