import type { Metadata } from "next";
export const metadata: Metadata = { title: "Videos", robots: { index: false, follow: false } };
export default function VideosLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
