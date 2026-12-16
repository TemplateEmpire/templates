import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/docs/" }, title: "Documentation", description: "Leasemoor developer documentation, API references, and integration guides." };
export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
