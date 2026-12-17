import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { BlogContent } from "@/components/sections/blog-content";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Insights on multi-agent AI systems, LLM observability, governance, and production engineering from the Cortex team.",
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return (
    <SiteShell>
      <BlogContent />
    </SiteShell>
  );
}
