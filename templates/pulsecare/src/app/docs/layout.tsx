import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Documentation | ${SITE_CONFIG.name}`,
  description:
    `${SITE_CONFIG.name} developer and provider documentation, setup guides, patient portal, scheduling, telehealth, HIPAA compliance, and API integrations.`,
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
