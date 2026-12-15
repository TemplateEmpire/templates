import type { Metadata } from "next";
export const metadata: Metadata = { title: "Housekeeping", robots: { index: false, follow: false } };
export default function HousekeepingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
