import type { Metadata } from "next";
export const metadata: Metadata = { title: "Context", robots: { index: false, follow: false } };
export default function ContextLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
