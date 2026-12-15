"use client";

import { DashboardHeaderActions } from "@/components/layout/dashboard-header-actions";
import { DashboardHeaderLeading } from "@/components/layout/dashboard-header-leading";

export function DashboardHeader({
  collapsed = false,
  mobileNavOpen = false,
  onMobileToggle,
}: Readonly<{
  collapsed?: boolean;
  mobileNavOpen?: boolean;
  onMobileToggle?: () => void;
}>) {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center border-b border-[var(--border-primary)] bg-[var(--bg-deep)]/90 backdrop-blur-xl">
      <DashboardHeaderLeading collapsed={collapsed} mobileNavOpen={mobileNavOpen} onMobileToggle={onMobileToggle} />
      <DashboardHeaderActions />
    </header>
  );
}
