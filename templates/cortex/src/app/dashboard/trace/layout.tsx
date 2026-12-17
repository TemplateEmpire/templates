import type { Metadata } from "next";
export const metadata: Metadata = { title: "Trace", robots: { index: false, follow: false } };
export default function TraceLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
