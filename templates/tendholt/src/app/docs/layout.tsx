import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/docs/" }, title: "Documentation", description: "Tendholt help center, setup guides, and integration documentation." };
export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
