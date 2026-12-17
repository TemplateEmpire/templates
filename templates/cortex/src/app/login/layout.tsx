import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: '/login/' },
  // Use `title.absolute` to bypass the root layout's `%s | ${SITE_CONFIG.name}`
  // template — otherwise the rendered <title> would double-suffix the brand
  // (e.g. "Sign In — Cortex | Cortex"). See parent: src/app/layout.tsx.
  title: { absolute: `Sign In | ${SITE_CONFIG.name}` },
  description: `Sign in to your ${SITE_CONFIG.name} account to orchestrate AI agents and monitor your fleet.`,
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
