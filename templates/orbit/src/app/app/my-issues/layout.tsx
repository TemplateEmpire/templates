import type { Metadata } from "next";
export const metadata: Metadata = { title: "My Issues", robots: { index: false, follow: false } };
export default function MyIssuesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
