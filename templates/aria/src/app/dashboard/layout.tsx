import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

// Dashboard is a private, authenticated-only surface. Keep the entire
// segment out of search indexes. Applies to all ~11 dashboard pages.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
