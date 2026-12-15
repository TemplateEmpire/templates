import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Careers | ${SITE_CONFIG.name}`,
  description:
    "Join the team reinventing healthcare software. Explore open roles in engineering, design, product, and sales.",
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
