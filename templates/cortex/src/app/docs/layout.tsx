import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/docs/" }, title: "Documentation", description: "Cortex developer documentation, API references, and agent deployment guides." };
export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
