import type { Metadata } from "next";
export const metadata: Metadata = { title: "Property Detail", robots: { index: false, follow: false } };
export default function PropertyDetailLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
