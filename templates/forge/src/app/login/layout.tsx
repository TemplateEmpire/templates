import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/login/" },
  title: "Sign In",
  description: `Sign in to your ${SITE_CONFIG.name} account to access your developer dashboard, API keys, and project settings.`,
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MotionScope>{children}</MotionScope>;
}
