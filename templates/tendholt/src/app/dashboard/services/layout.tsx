import type { Metadata } from "next";
export const metadata: Metadata = { title: "Services", robots: { index: false, follow: false } };
export default function ServicesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
