import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Create Account",
  description: `Create your ${SITE_CONFIG.name} account and start delivering better patient care today.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
