import type { Metadata } from "next";
export const metadata: Metadata = { title: "Fleet Map", robots: { index: false, follow: false } };
export default function FleetMapLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
