import type { Metadata } from "next";
export const metadata: Metadata = { title: "Guests", robots: { index: false, follow: false } };
export default function GuestsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
