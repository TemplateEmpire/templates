import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

/**
 * Dashboard layout — wraps every /dashboard/* route in <MotionScope>
 * (which provides <MotionConfig reducedMotion="user">) because the
 * dashboard shell, sidebar, dropdowns, and page transitions use raw
 * `motion.*` and `AnimatePresence`. Each child page declares its own
 * metadata; this layout intentionally keeps metadata out of scope so
 * the child page titles surface verbatim.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionScope>{children}</MotionScope>;
}
