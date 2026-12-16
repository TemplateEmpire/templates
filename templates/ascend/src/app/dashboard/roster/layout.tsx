import type { Metadata } from "next";
export const metadata: Metadata = { title: "Roster", robots: { index: false, follow: false } };
export default function RosterLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
