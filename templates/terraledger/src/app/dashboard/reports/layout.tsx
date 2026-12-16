import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/dashboard/reports/' },
  title: `Reports | ${SITE_CONFIG.name}`,
  description: "Generate CSRD-ready PDF reports with one click. Full audit trail, board-ready formatting, and regulatory compliance built in.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
