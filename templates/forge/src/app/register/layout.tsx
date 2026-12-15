import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/register/" },
  title: "Create Account",
  description: `Start building with ${SITE_CONFIG.name}. Create your developer account, generate API keys, and ship to production in under five minutes.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MotionScope>{children}</MotionScope>;
}
