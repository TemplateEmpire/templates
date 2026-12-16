import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/calculator/' },
  title: `Scope Calculator | ${SITE_CONFIG.name}`,
  description: "GHG Protocol-aligned emission factor calculator. Compute Scope 1, 2, and 3 emissions for any sector with built-in methodology.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
