import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: '/two-factor/' },
  // Use `title.absolute` to bypass the root layout's `%s | ${SITE_CONFIG.name}`
  // template — otherwise the rendered <title> would double-suffix the brand
  // (e.g. "Two-Factor Verification — Cortex | Cortex"). See parent: src/app/layout.tsx.
  title: { absolute: `Two-Factor Verification | ${SITE_CONFIG.name}` },
  description: `Verify your identity with two-factor authentication to access your ${SITE_CONFIG.name} workspace.`,
  robots: { index: false, follow: false },
};

export default function TwoFactorLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
