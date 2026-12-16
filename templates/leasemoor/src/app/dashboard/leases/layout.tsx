import type { Metadata } from "next";
export const metadata: Metadata = { title: "Leases", robots: { index: false, follow: false } };
export default function LeasesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
