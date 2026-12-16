import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/" },
  title: "Documentation",
  description:
    `Get started with ${SITE_CONFIG.name}. Guides for virtual cards, expense management, ledger reconciliation, analytics, and API integrations.`,
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
