import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The register page is a Client Component (interactive sign-up form), so
// it can't export `metadata` itself. This passthrough server layout
// supplies the route metadata; the title inherits the root
// `%s | ${name}` template, giving "Create Account | Aria". Auth surfaces
// are kept out of search indexes.
export const metadata: Metadata = {
  title: "Create Account",
  description: `Create your ${SITE_CONFIG.name} account and get started.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
