import type { Metadata } from "next";
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: '/register/' },
  // Use `title.absolute` to bypass the root layout's `%s | ${SITE_CONFIG.name}`
  // template — otherwise the rendered <title> would double-suffix the brand
  // (e.g. "Create Account — Cortex | Cortex"). See parent: src/app/layout.tsx.
  title: { absolute: `Create Account | ${SITE_CONFIG.name}` },
  description: `Start your free trial of ${SITE_CONFIG.name}. Deploy and govern your first AI agent in minutes.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <MotionScope>{children}</MotionScope>;
}
