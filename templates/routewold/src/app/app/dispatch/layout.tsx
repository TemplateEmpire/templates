import type { Metadata } from "next";
export const metadata: Metadata = { title: "Dispatch", robots: { index: false, follow: false } };
export default function DispatchLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
