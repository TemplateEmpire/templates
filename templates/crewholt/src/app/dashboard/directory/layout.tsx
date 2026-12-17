import type { Metadata } from "next";
export const metadata: Metadata = { title: "Directory", robots: { index: false, follow: false } };
export default function DirectoryLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
