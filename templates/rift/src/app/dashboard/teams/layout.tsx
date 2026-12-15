import type { Metadata } from "next";
export const metadata: Metadata = { title: "Teams", robots: { index: false, follow: false } };
export default function TeamsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
