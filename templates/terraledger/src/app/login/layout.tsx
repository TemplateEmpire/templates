import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/login/' },
  title: "Sign In",
  description: `Sign in to your ${SITE_CONFIG.name} account to access your carbon accounting dashboard and ESG reporting tools.`,
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
