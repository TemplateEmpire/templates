import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/integrations/' },
  title: `Integrations | ${SITE_CONFIG.name}`,
  description: `Connect ${SITE_CONFIG.name} to your existing tools. Native integrations with ERP systems, IoT sensors, energy providers, and supply chain platforms.`,
};

export default function IntegrationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
