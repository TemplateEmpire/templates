import type { Metadata } from "next";
export const metadata: Metadata = { title: "Org Chart", robots: { index: false, follow: false } };
export default function OrgChartLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
