import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/empty/' },
  title: `Get Started | ${SITE_CONFIG.name}`,
  description: `Welcome to ${SITE_CONFIG.name}. Connect your first data source and begin tracking your organisation's carbon emissions.`,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
