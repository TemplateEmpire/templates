import type { Metadata } from "next";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export default function EmptyLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
