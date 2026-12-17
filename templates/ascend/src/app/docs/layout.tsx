import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/docs/" }, title: "Documentation", description: "Ascend developer documentation, API references, and LMS integration guides." };
export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
