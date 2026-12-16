import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/supply-chain/' },
  title: `Supply Chain | ${SITE_CONFIG.name}`,
  description: "Map and monitor Scope 3 supply chain emissions. Track Tier-1 and Tier-2 vendor carbon footprints with automated data collection.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
