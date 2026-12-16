import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: {
    template: "%s · Ascend Dashboard",
    default: "Dashboard · Ascend",
  },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionScope>
      <DashboardShell>{children}</DashboardShell>
    </MotionScope>
  );
}
