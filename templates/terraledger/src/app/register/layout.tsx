import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/register/' },
  title: "Create Account",
  description: `Start your free 14-day trial of ${SITE_CONFIG.name}. Set up your carbon accounting workspace and begin tracking Scope 1, 2, and 3 emissions today.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
