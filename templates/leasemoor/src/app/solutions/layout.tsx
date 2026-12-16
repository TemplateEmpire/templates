import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/solutions/" }, title: "Solutions", description: "Leasemoor property management solutions for individual landlords, letting agents, and large portfolios." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
