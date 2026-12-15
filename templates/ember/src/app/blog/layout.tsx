import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
  title: "Blog",
  description: `Startup growth tips, product launch playbooks, and founder stories from the ${SITE_CONFIG.name} team.`,
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
