import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Blog",
  description:
    `Healthcare insights, telehealth trends, and clinical best practices from the ${SITE_CONFIG.name} team.`,
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
