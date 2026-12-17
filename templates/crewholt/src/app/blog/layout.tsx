import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/blog/" }, title: "Blog", description: "HR insights, people operations best practices, and Crewholt product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
