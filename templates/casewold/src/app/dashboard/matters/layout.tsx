import type { Metadata } from "next";
export const metadata: Metadata = { title: "Matters", robots: { index: false, follow: false } };
export default function MattersLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
