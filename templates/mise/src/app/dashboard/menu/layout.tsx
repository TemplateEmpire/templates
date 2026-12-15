import type { Metadata } from "next";
export const metadata: Metadata = { title: "Menu", robots: { index: false, follow: false } };
export default function MenuLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
