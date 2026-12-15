import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Dashboard",
  description: `${SITE_CONFIG.name} clinical dashboard: patient records, scheduling, health metrics, and more.`,
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
