import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <MotionScope>
      <DashboardShell>{children}</DashboardShell>
    </MotionScope>
  );
}
