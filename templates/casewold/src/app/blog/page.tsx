import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { BlogIndexClient } from "./blog-index-client";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
  title: "Blog",
  description: `Insights on legal practice management, billing, and productivity from the ${SITE_CONFIG.name} team.`,
  openGraph: {
    title: `Blog | ${SITE_CONFIG.name}`,
    description: `Insights on legal practice management, billing, and productivity from the ${SITE_CONFIG.name} team.`,
  },
};

export default function BlogIndexPage() {
  return <BlogIndexClient />;
}
