import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: '/login/' },
  title: "Sign In",
  description: `Sign in to your ${SITE_CONFIG.name} account to manage properties, sync channels, and review bookings.`,
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
