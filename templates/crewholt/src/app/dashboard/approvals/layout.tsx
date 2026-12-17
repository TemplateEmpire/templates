import type { Metadata } from "next";
export const metadata: Metadata = { title: "Approvals", robots: { index: false, follow: false } };
export default function ApprovalsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
