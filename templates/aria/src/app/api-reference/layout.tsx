import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The API reference page is a Client Component (it uses interactive
// endpoint browsing), so it can't export `metadata` itself. This
// passthrough server layout supplies the route metadata; the title
// inherits the root `%s | ${name}` template, giving "API Reference | Aria".
export const metadata: Metadata = {
  title: "API Reference",
  description: `Explore the ${SITE_CONFIG.name} API: endpoints, authentication, and SDK usage.`,
};

export default function ApiReferenceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
