import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Case Studies",
  description: `See how teams use ${SITE_CONFIG.name} to drive campaign performance, automate workflows, and grow revenue.`,
};

export default function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
