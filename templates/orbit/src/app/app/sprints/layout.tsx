import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sprints", robots: { index: false, follow: false } };
export default function SprintsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
