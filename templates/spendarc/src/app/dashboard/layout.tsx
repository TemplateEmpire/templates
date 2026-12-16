import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
  description: `Manage your business expenses, virtual cards, and transactions in the ${SITE_CONFIG.name} dashboard.`,
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
