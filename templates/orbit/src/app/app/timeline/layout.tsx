import type { Metadata } from "next";
export const metadata: Metadata = { title: "Timeline", robots: { index: false, follow: false } };
export default function TimelineLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
