import type { Metadata } from "next";
export const metadata: Metadata = { title: "Forums", robots: { index: false, follow: false } };
export default function ForumsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
