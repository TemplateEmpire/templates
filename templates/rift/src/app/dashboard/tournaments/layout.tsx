import type { Metadata } from "next";
export const metadata: Metadata = { title: "Tournaments", robots: { index: false, follow: false } };
export default function TournamentsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
