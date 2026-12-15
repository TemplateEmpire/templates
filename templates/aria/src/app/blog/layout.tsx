import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The blog index page is a Client Component, so it can't export
// `metadata` itself. This passthrough server layout supplies the route
// metadata; the title inherits the root `%s | ${name}` template →
// "Blog | Aria". Individual posts under blog/[slug] would override this
// with their own per-post metadata.
export const metadata: Metadata = {
  title: "Blog",
  description: `News, product updates, and writing tips from the ${SITE_CONFIG.name} team.`,
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
