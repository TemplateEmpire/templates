import type { Metadata } from "next";
export const metadata: Metadata = { title: "Cycles", robots: { index: false, follow: false } };
export default function CyclesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
