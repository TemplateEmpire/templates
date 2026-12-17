import type { Metadata } from "next";
export const metadata: Metadata = { title: "Routes", robots: { index: false, follow: false } };
export default function RoutesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
