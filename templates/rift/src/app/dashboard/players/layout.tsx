import type { Metadata } from "next";
export const metadata: Metadata = { title: "Players", robots: { index: false, follow: false } };
export default function PlayersLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
