import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: '/forgot-password/' },
  // Use `title.absolute` to bypass the root layout's `%s | ${SITE_CONFIG.name}`
  // template — otherwise the rendered <title> would double-suffix the brand
  // (e.g. "Reset Password — Cortex | Cortex"). See parent: src/app/layout.tsx.
  title: { absolute: `Reset Password | ${SITE_CONFIG.name}` },
  description: `Reset your ${SITE_CONFIG.name} account password.`,
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
