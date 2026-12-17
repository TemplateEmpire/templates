import type { Metadata } from "next";
export const metadata: Metadata = { title: "Benefits", robots: { index: false, follow: false } };
export default function BenefitsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
