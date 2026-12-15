import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Docs",
  description: `${SITE_CONFIG.name} documentation: guides, API references, and integration walkthroughs to help you build faster.`,
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
