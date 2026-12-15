import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join the ${SITE_CONFIG.name} team. We're hiring exceptional people to build the future of marketing automation.`,
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
