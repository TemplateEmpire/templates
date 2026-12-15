import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    `Simple, transparent pricing for ${SITE_CONFIG.name}'s telehealth platform. Plans for solo practitioners, clinics, and enterprise health systems.`,
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
