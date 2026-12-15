import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Security",
  description: `Learn how ${SITE_CONFIG.name} protects your data with enterprise-grade security, encryption, and compliance.`,
};

export default function SecurityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
