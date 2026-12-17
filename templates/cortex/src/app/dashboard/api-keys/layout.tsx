import type { Metadata } from "next";
export const metadata: Metadata = { title: "API Keys", robots: { index: false, follow: false } };
export default function ApiKeysLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
