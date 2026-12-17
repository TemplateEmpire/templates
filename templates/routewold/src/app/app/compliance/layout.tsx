import type { Metadata } from "next";
export const metadata: Metadata = { title: "Compliance", robots: { index: false, follow: false } };
export default function ComplianceLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
