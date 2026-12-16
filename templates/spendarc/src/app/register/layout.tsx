import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Get Started",
  description: `Create your ${SITE_CONFIG.name} account and start managing business expenses in minutes.`,
  robots: { index: false, follow: false },
};

// NOTE: This route tree contains no runtime Motion usage. Keep server-only
// to avoid pulling motion/react into a critical auth-page bundle. See
// src/app/login/layout.tsx for the full rationale.
export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
