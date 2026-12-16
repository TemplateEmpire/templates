import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { PricingClient } from "./pricing-client";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Simple, transparent pricing for law firms of every size. Start free and scale with ${SITE_CONFIG.name}.`,
  openGraph: {
    title: `Pricing | ${SITE_CONFIG.name}`,
    description: `Simple, transparent pricing for law firms of every size. Start free and scale with ${SITE_CONFIG.name}.`,
  },
};

export default function PricingPage() {
  return <PricingClient />;
}
