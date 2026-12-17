import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Create Account",
  description: `Start your free 14-day trial of ${SITE_CONFIG.name}. Set up your firm's matter pipeline, time billing, and document vault in minutes.`,
  robots: { index: false, follow: false },
};

// NOTE: This route tree contains no runtime Motion usage. Keep server-only
// to avoid pulling motion/react into a critical auth-page bundle. See
// src/app/login/layout.tsx for the full rationale.
export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
