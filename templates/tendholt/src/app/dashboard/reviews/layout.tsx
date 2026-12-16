import type { Metadata } from "next";
export const metadata: Metadata = { title: "Reviews", robots: { index: false, follow: false } };
export default function ReviewsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
