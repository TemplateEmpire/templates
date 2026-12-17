import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: '/forgot-password/' },
  title: "Reset Password",
  description: `Reset your ${SITE_CONFIG.name} account password.`,
  robots: { index: false, follow: false },
};

// NOTE: This route tree contains no runtime Motion usage. Keep server-only
// to avoid pulling motion/react into a critical auth-page bundle. See
// src/app/login/layout.tsx for the full rationale.
export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
