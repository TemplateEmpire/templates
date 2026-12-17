import type { Metadata } from "next";
export const metadata: Metadata = { title: "Performance", robots: { index: false, follow: false } };
export default function PerformanceLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
