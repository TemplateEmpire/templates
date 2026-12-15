import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `Meet the team behind ${SITE_CONFIG.name}. We're building the fastest way for startups to go from idea to launch.`,
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
