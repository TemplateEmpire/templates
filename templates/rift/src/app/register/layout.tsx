import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Create Account",
  description: `Start free on ${SITE_CONFIG.name}. Set up your tournament workspace and begin running brackets, rosters, and live match tracking today.`,
  robots: { index: false, follow: false },
};

// NOTE: This route tree contains no runtime Motion usage. Keep server-only
// to avoid pulling motion/react into a critical auth-page bundle. See
// src/app/login/layout.tsx for the full rationale.
export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
