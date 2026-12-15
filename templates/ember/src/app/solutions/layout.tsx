import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Solutions",
  description: `Discover how ${SITE_CONFIG.name} helps teams across industries build, ship, and grow faster with purpose-built solutions.`,
};

export default function SolutionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
