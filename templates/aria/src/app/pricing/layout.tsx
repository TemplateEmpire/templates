import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The pricing page is a Client Component (it has an interactive plan
// toggle), so it can't export `metadata` itself. This passthrough server
// layout supplies the route metadata; the title inherits the root
// `%s | ${name}` template, giving "Pricing | Aria".
export const metadata: Metadata = {
  title: "Pricing",
  description: `Simple, transparent pricing for ${SITE_CONFIG.name}. Find the plan that fits your team.`,
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
