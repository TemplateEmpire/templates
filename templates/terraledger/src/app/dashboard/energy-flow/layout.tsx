import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/energy-flow/' },
  title: `Energy Flow | ${SITE_CONFIG.name}`,
  description: "Visualise energy consumption and emission flows across your organisation. Sankey diagrams for diesel, electricity, manufacturing, and office emissions.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
