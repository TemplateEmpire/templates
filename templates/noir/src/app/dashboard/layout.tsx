import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardTransition } from "@/components/layout/dashboard-transition";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <MotionScope>
      <div className="flex min-h-[100dvh] flex-col bg-background lg:flex-row">
        <DashboardSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DashboardHeader />
          <main id="main-content" className="relative flex-1 overflow-y-auto">
            <DashboardTransition>
              {children}
            </DashboardTransition>
          </main>
        </div>
      </div>
    </MotionScope>
  );
}
