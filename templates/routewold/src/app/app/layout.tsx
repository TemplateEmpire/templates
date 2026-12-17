import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "App",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionScope>
      <AppShell>
        <DashboardTransition>{children}</DashboardTransition>
      </AppShell>
    </MotionScope>
  );
}
