import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/settings/' },
  title: `Settings | ${SITE_CONFIG.name}`,
  description: `Configure your ${SITE_CONFIG.name} workspace. Manage team members, API keys, notification preferences, and account settings.`,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
