import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in to your ${SITE_CONFIG.name} account to manage tournaments, rosters, and live match tracking.`,
  robots: { index: false, follow: false },
};

// NOTE: This route tree contains no runtime Motion usage (login/page.tsx is a
// pure client component form with no motion/react imports). Wrapping it in
// <MotionScope> would force the ~120 KB motion/react runtime into this
// critical auth-page bundle for no behavioural benefit. Keep this layout
// server-only — preserves the "zero Motion runtime on motion-free routes"
// goal of this PR.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
