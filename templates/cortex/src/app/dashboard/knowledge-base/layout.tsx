import type { Metadata } from "next";
export const metadata: Metadata = { title: "Knowledge Base", robots: { index: false, follow: false } };
export default function KnowledgeBaseLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
