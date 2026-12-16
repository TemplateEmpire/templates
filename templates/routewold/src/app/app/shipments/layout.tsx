import type { Metadata } from "next";
export const metadata: Metadata = { title: "Shipments", robots: { index: false, follow: false } };
export default function ShipmentsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
