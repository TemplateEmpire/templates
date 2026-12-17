import type { Metadata } from "next";
export const metadata: Metadata = { title: "Route Optimiser", robots: { index: false, follow: false } };
export default function RouteOptimizerLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
