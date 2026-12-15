import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The login page is a Client Component (interactive auth form), so it
// can't export `metadata` itself. This passthrough server layout supplies
// the route metadata; the title inherits the root `%s | ${name}` template
// → "Sign In | Aria". Auth surfaces are kept out of search indexes.
export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in to your ${SITE_CONFIG.name} account.`,
  robots: { index: false, follow: false },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
