import type { Metadata } from "next";
export const metadata: Metadata = { title: "Properties", robots: { index: false, follow: false } };
export default function PropertiesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
