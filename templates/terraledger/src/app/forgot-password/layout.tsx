import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/forgot-password/' },
  title: "Reset Password",
  description: `Reset your ${SITE_CONFIG.name} account password.`,
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
