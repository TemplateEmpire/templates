import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/" },
  title: "Documentation",
  description: "Complete documentation for the Forge API, SDKs, CLI, and webhooks. Quickstarts, guides, and full API reference to get from zero to production in minutes.",
};

export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
