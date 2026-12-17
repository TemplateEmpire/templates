import type { Metadata } from "next";
export const metadata: Metadata = { title: "Leave Management", robots: { index: false, follow: false } };
export default function LeaveLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
