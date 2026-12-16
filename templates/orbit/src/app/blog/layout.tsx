import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/blog/" }, title: "Blog", description: "Engineering insights, project management best practices, and Orbit product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
