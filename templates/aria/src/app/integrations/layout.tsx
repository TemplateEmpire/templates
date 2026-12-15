import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The integrations page is a Client Component, so it can't export
// `metadata` itself. This passthrough server layout supplies the route
// metadata; the title inherits the root `%s | ${name}` template,
// giving "Integrations | Aria".
export const metadata: Metadata = {
  title: "Integrations",
  description: `Connect ${SITE_CONFIG.name} to the tools your team already uses.`,
};

export default function IntegrationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
