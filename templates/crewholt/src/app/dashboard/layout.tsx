import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionScope>
      <DashboardShell>
        <DashboardTransition>{children}</DashboardTransition>
      </DashboardShell>
    </MotionScope>
  );
}
