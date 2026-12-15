import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Features",
  description: `Explore everything ${SITE_CONFIG.name} gives you out of the box, from landing pages and auth to app dashboards and analytics. Built for startups that need to ship fast.`,
};

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
