import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "System Status",
  description: `Real-time system status and uptime history for all ${SITE_CONFIG.name} services.`,
};

export default function StatusLayout({ children }: { children: React.ReactNode }) {
  return children;
}
