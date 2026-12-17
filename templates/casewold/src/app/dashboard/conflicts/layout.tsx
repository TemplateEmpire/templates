import type { Metadata } from "next";
export const metadata: Metadata = { title: "Conflict Check", robots: { index: false, follow: false } };
export default function ConflictsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
