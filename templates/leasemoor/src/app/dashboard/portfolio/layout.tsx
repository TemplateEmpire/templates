import type { Metadata } from "next";
export const metadata: Metadata = { title: "Portfolio", robots: { index: false, follow: false } };
export default function PortfolioLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
