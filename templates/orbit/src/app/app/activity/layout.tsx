import type { Metadata } from "next";
export const metadata: Metadata = { title: "Activity", robots: { index: false, follow: false } };
export default function ActivityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
