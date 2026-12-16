import type { Metadata } from "next";
export const metadata: Metadata = { title: "Listings", robots: { index: false, follow: false } };
export default function ListingsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
