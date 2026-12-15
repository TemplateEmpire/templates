import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/forgot-password/" },
  title: "Reset Password",
  description: `Reset your ${SITE_CONFIG.name} developer account password.`,
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MotionScope>{children}</MotionScope>;
}
