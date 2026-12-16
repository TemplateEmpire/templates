import type { Metadata } from "next";
export const metadata: Metadata = { title: "Backlog", robots: { index: false, follow: false } };
export default function BacklogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
