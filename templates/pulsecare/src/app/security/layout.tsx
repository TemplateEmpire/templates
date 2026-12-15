import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Security at ${SITE_CONFIG.name}`,
  description:
    `Learn how ${SITE_CONFIG.name} protects your health data with enterprise-grade infrastructure, encryption, and compliance certifications.`,
};

export default function SecurityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
